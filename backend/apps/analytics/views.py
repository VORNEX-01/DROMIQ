from django.db.models import Count
from drf_spectacular.utils import extend_schema
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsOperationsUser
from apps.fleet.models import Driver, Vehicle
from apps.shipments.models import Shipment
from .serializers import DashboardSummarySerializer


class DashboardSummaryView(APIView):
    permission_classes = [IsAuthenticated, IsOperationsUser]

    @extend_schema(responses=DashboardSummarySerializer)
    def get(self, request):
        active_statuses = ["picked_up", "in_transit", "out_for_delivery"]
        status_rows = Shipment.objects.values("status").annotate(total=Count("id")).order_by("status")
        total = Shipment.objects.count()
        delivered = Shipment.objects.filter(status=Shipment.Status.DELIVERED).count()
        return Response({
            "metrics": {
                "total_shipments": total,
                "active_shipments": Shipment.objects.filter(status__in=active_statuses).count(),
                "delivered_shipments": delivered,
                "delayed_shipments": Shipment.objects.filter(status=Shipment.Status.DELAYED).count(),
                "available_drivers": Driver.objects.filter(status=Driver.Status.AVAILABLE).count(),
                "available_vehicles": Vehicle.objects.filter(status=Vehicle.Status.AVAILABLE).count(),
                "delivery_rate": round((delivered / total) * 100, 1) if total else 0,
            },
            "shipment_status": list(status_rows),
            "recent_shipments": list(
                Shipment.objects.select_related("customer")
                .values("id", "tracking_number", "recipient_name", "destination_city", "status", "created_at")
                .order_by("-created_at")[:8]
            ),
        })
