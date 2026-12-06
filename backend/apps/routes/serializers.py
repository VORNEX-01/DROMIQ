from rest_framework import serializers
from .models import Route, RouteStop


class RouteStopSerializer(serializers.ModelSerializer):
    class Meta:
        model = RouteStop
        fields = ["id", "shipment", "sequence", "address", "city", "latitude", "longitude", "status", "estimated_arrival"]
        read_only_fields = ["id"]


class RouteSerializer(serializers.ModelSerializer):
    stops = RouteStopSerializer(many=True, read_only=True)
    driver_name = serializers.CharField(source="driver.full_name", read_only=True)
    vehicle_code = serializers.CharField(source="vehicle.vehicle_code", read_only=True)

    class Meta:
        model = Route
        fields = ["id", "route_code", "name", "status", "driver", "driver_name", "vehicle", "vehicle_code", "scheduled_date", "stops", "created_at"]
        read_only_fields = ["id", "created_at", "stops"]
