import uuid

from django.conf import settings
from django.db import models


def generate_tracking_number() -> str:
    return f"PRC-{uuid.uuid4().hex[:10].upper()}"


class Shipment(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        CONFIRMED = "confirmed", "Confirmed"
        PICKED_UP = "picked_up", "Picked up"
        IN_TRANSIT = "in_transit", "In transit"
        OUT_FOR_DELIVERY = "out_for_delivery", "Out for delivery"
        DELIVERED = "delivered", "Delivered"
        DELAYED = "delayed", "Delayed"
        CANCELLED = "cancelled", "Cancelled"

    tracking_number = models.CharField(max_length=20, unique=True, default=generate_tracking_number, editable=False, db_index=True)
    customer = models.ForeignKey("customers.Customer", on_delete=models.PROTECT, related_name="shipments")
    sender_name = models.CharField(max_length=160)
    sender_phone = models.CharField(max_length=40, blank=True)
    recipient_name = models.CharField(max_length=160)
    recipient_phone = models.CharField(max_length=40, blank=True)
    origin_address = models.CharField(max_length=255)
    origin_city = models.CharField(max_length=120)
    origin_country = models.CharField(max_length=120, default="Netherlands")
    destination_address = models.CharField(max_length=255)
    destination_city = models.CharField(max_length=120)
    destination_country = models.CharField(max_length=120, default="Netherlands")
    weight_kg = models.DecimalField(max_digits=9, decimal_places=2, default=0)
    status = models.CharField(max_length=24, choices=Status.choices, default=Status.PENDING, db_index=True)
    estimated_delivery = models.DateTimeField(null=True, blank=True)
    delivered_at = models.DateTimeField(null=True, blank=True)
    driver = models.ForeignKey("fleet.Driver", on_delete=models.SET_NULL, null=True, blank=True, related_name="shipments")
    vehicle = models.ForeignKey("fleet.Vehicle", on_delete=models.SET_NULL, null=True, blank=True, related_name="shipments")
    route = models.ForeignKey("routes.Route", on_delete=models.SET_NULL, null=True, blank=True, related_name="shipments")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["status", "created_at"]),
            models.Index(fields=["destination_city", "status"]),
            models.Index(fields=["customer", "created_at"]),
        ]

    def __str__(self) -> str:
        return self.tracking_number


class ShipmentEvent(models.Model):
    shipment = models.ForeignKey(Shipment, on_delete=models.CASCADE, related_name="events")
    previous_status = models.CharField(max_length=24, blank=True)
    new_status = models.CharField(max_length=24, choices=Shipment.Status.choices)
    note = models.CharField(max_length=500, blank=True)
    location_label = models.CharField(max_length=180, blank=True)
    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.shipment.tracking_number}: {self.new_status}"
