from django.db.models import Count
from django.db.models.deletion import ProtectedError
from rest_framework import viewsets
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated

from apps.accounts.permissions import IsOperationsUser
from .models import Customer
from .serializers import CustomerSerializer


class CustomerViewSet(viewsets.ModelViewSet):
    serializer_class = CustomerSerializer
    permission_classes = [IsAuthenticated, IsOperationsUser]
    queryset = Customer.objects.annotate(shipment_count=Count("shipments")).order_by("contact_name")
    search_fields = ["company_name", "contact_name", "email", "phone"]
    filterset_fields = ["is_active"]
    ordering_fields = ["contact_name", "created_at", "shipment_count"]

    def perform_destroy(self, instance):
        try:
            instance.delete()
        except ProtectedError as exc:
            raise ValidationError({
                "detail": "Customers with existing shipments cannot be deleted. Deactivate the customer instead."
            }) from exc
