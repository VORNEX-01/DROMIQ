from django.db import models


class Driver(models.Model):
    class Status(models.TextChoices):
        AVAILABLE = "available", "Available"
        ON_ROUTE = "on_route", "On route"
        OFF_DUTY = "off_duty", "Off duty"

    full_name = models.CharField(max_length=160)
    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=40)
    license_number = models.CharField(max_length=80, unique=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.AVAILABLE)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["full_name"]

    def __str__(self) -> str:
        return self.full_name


class Vehicle(models.Model):
    class VehicleType(models.TextChoices):
        VAN = "van", "Van"
        TRUCK = "truck", "Truck"
        MOTORCYCLE = "motorcycle", "Motorcycle"
        OTHER = "other", "Other"

    class Status(models.TextChoices):
        AVAILABLE = "available", "Available"
        IN_TRANSIT = "in_transit", "In transit"
        MAINTENANCE = "maintenance", "Maintenance"

    vehicle_code = models.CharField(max_length=40, unique=True)
    plate_number = models.CharField(max_length=40, blank=True)
    vehicle_type = models.CharField(max_length=20, choices=VehicleType.choices, default=VehicleType.VAN)
    make_model = models.CharField(max_length=120, blank=True)
    capacity_kg = models.DecimalField(max_digits=9, decimal_places=2, default=0)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.AVAILABLE)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["vehicle_code"]

    def __str__(self) -> str:
        return f"{self.vehicle_code} · {self.plate_number}".strip(" ·")
