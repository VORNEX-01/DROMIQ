from django.utils import timezone
from rest_framework import viewsets
from rest_framework.exceptions import PermissionDenied
from rest_framework.generics import RetrieveAPIView
from rest_framework.permissions import AllowAny, IsAuthenticated

from apps.accounts.permissions import IsOperationsUser
from .models import Shipment, ShipmentEvent
from .serializers import PublicTrackingSerializer, ShipmentSerializer


class ShipmentViewSet(viewsets.ModelViewSet):
    serializer_class = ShipmentSerializer
    permission_classes = [IsAuthenticated]
    filterset_fields = ["status", "customer", "driver", "vehicle", "route", "destination_city"]
    search_fields = ["tracking_number", "recipient_name", "sender_name", "destination_city", "origin_city"]
    ordering_fields = ["created_at", "updated_at", "estimated_delivery", "status"]

    def get_queryset(self):
        queryset = Shipment.objects.select_related("customer", "driver", "vehicle", "route").prefetch_related("events")
        user = self.request.user
        if user.is_superuser or getattr(user, "role", "") in {"admin", "operations"}:
            return queryset
        profile = getattr(user, "customer_profile", None)
        if profile:
            return queryset.filter(customer=profile)
        return queryset.none()

    def get_permissions(self):
        if self.action in {"create", "update", "partial_update", "destroy"}:
            return [IsOperationsUser()]
        return [permission() for permission in self.permission_classes]

    def perform_create(self, serializer):
        user = self.request.user
        if getattr(user, "role", "") == "customer":
            profile = getattr(user, "customer_profile", None)
            if not profile:
                raise PermissionDenied("A customer profile is required.")
            shipment = serializer.save(customer=profile)
        else:
            shipment = serializer.save()
        ShipmentEvent.objects.create(
            shipment=shipment,
            new_status=shipment.status,
            note="Shipment created",
            created_by=user,
        )

    def perform_update(self, serializer):
        previous_status = serializer.instance.status
        shipment = serializer.save()
        if previous_status != shipment.status:
            if shipment.status == Shipment.Status.DELIVERED and not shipment.delivered_at:
                shipment.delivered_at = timezone.now()
                shipment.save(update_fields=["delivered_at", "updated_at"])
            ShipmentEvent.objects.create(
                shipment=shipment,
                previous_status=previous_status,
                new_status=shipment.status,
                note="Status updated",
                created_by=self.request.user,
            )


class PublicTrackingView(RetrieveAPIView):
    serializer_class = PublicTrackingSerializer
    permission_classes = [AllowAny]
    lookup_field = "tracking_number"
    lookup_url_kwarg = "tracking_number"
    queryset = Shipment.objects.prefetch_related("events").all()
