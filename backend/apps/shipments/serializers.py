from drf_spectacular.utils import extend_schema_field
from rest_framework import serializers

from .models import Shipment, ShipmentEvent


class ShipmentEventSerializer(serializers.ModelSerializer):
    class Meta:
        model = ShipmentEvent
        fields = [
            "id",
            "previous_status",
            "new_status",
            "note",
            "location_label",
            "latitude",
            "longitude",
            "created_at",
        ]
        read_only_fields = fields


class ShipmentSerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(source="customer.company_name", read_only=True)
    customer_contact = serializers.CharField(source="customer.contact_name", read_only=True)
    events = ShipmentEventSerializer(many=True, read_only=True)

    class Meta:
        model = Shipment
        fields = [
            "id",
            "tracking_number",
            "customer",
            "customer_name",
            "customer_contact",
            "sender_name",
            "sender_phone",
            "recipient_name",
            "recipient_phone",
            "origin_address",
            "origin_city",
            "origin_country",
            "destination_address",
            "destination_city",
            "destination_country",
            "weight_kg",
            "status",
            "estimated_delivery",
            "delivered_at",
            "driver",
            "vehicle",
            "route",
            "events",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "tracking_number",
            "delivered_at",
            "events",
            "created_at",
            "updated_at",
        ]


class PublicTrackingSerializer(serializers.ModelSerializer):
    events = serializers.SerializerMethodField()

    class Meta:
        model = Shipment
        fields = [
            "tracking_number",
            "status",
            "origin_city",
            "origin_country",
            "destination_city",
            "destination_country",
            "estimated_delivery",
            "delivered_at",
            "created_at",
            "events",
        ]

    @extend_schema_field(ShipmentEventSerializer(many=True))
    def get_events(self, obj):
        return ShipmentEventSerializer(obj.events.all(), many=True).data
