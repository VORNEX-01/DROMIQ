from django.db.models import Count, Q
from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from apps.accounts.permissions import IsOperationsUser
from .models import Driver, Vehicle
from .serializers import DriverSerializer, VehicleSerializer


class DriverViewSet(viewsets.ModelViewSet):
    serializer_class = DriverSerializer
    permission_classes = [IsAuthenticated, IsOperationsUser]
    queryset = Driver.objects.annotate(
        active_shipments=Count("shipments", filter=Q(shipments__status__in=["picked_up", "in_transit", "out_for_delivery"]))
    )
    search_fields = ["full_name", "phone", "license_number"]
    filterset_fields = ["status"]
    ordering_fields = ["full_name", "created_at"]


class VehicleViewSet(viewsets.ModelViewSet):
    serializer_class = VehicleSerializer
    permission_classes = [IsAuthenticated, IsOperationsUser]
    queryset = Vehicle.objects.annotate(
        active_shipments=Count("shipments", filter=Q(shipments__status__in=["picked_up", "in_transit", "out_for_delivery"]))
    )
    search_fields = ["vehicle_code", "plate_number", "make_model"]
    filterset_fields = ["status", "vehicle_type"]
    ordering_fields = ["vehicle_code", "created_at"]
