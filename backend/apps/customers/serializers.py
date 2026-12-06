from rest_framework import serializers
from .models import Customer


class CustomerSerializer(serializers.ModelSerializer):
    shipment_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Customer
        fields = ["id", "company_name", "contact_name", "email", "phone", "address", "is_active", "shipment_count", "created_at"]
        read_only_fields = ["id", "created_at", "shipment_count"]
