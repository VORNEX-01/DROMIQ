from rest_framework import serializers


class DashboardMetricsSerializer(serializers.Serializer):
    total_shipments = serializers.IntegerField()
    active_shipments = serializers.IntegerField()
    delivered_shipments = serializers.IntegerField()
    delayed_shipments = serializers.IntegerField()
    available_drivers = serializers.IntegerField()
    available_vehicles = serializers.IntegerField()
    delivery_rate = serializers.FloatField()


class ShipmentStatusCountSerializer(serializers.Serializer):
    status = serializers.CharField()
    total = serializers.IntegerField()


class RecentShipmentSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    tracking_number = serializers.CharField()
    recipient_name = serializers.CharField()
    destination_city = serializers.CharField()
    status = serializers.CharField()
    created_at = serializers.DateTimeField()


class DashboardSummarySerializer(serializers.Serializer):
    metrics = DashboardMetricsSerializer()
    shipment_status = ShipmentStatusCountSerializer(many=True)
    recent_shipments = RecentShipmentSerializer(many=True)
