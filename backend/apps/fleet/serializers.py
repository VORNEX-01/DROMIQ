from rest_framework import serializers
from .models import Driver, Vehicle


class DriverSerializer(serializers.ModelSerializer):
    active_shipments = serializers.IntegerField(read_only=True)

    class Meta:
        model = Driver
        fields = ["id", "full_name", "email", "phone", "license_number", "status", "active_shipments", "created_at"]
        read_only_fields = ["id", "created_at", "active_shipments"]


class VehicleSerializer(serializers.ModelSerializer):
    active_shipments = serializers.IntegerField(read_only=True)

    class Meta:
        model = Vehicle
        fields = ["id", "vehicle_code", "plate_number", "vehicle_type", "make_model", "capacity_kg", "status", "active_shipments", "created_at"]
        read_only_fields = ["id", "created_at", "active_shipments"]
