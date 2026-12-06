from django.contrib import admin
from .models import Driver, Vehicle

@admin.register(Driver)
class DriverAdmin(admin.ModelAdmin):
    list_display = ["full_name", "phone", "license_number", "status", "created_at"]
    search_fields = ["full_name", "phone", "license_number"]
    list_filter = ["status"]

@admin.register(Vehicle)
class VehicleAdmin(admin.ModelAdmin):
    list_display = ["vehicle_code", "plate_number", "vehicle_type", "status", "capacity_kg"]
    search_fields = ["vehicle_code", "plate_number", "make_model"]
    list_filter = ["vehicle_type", "status"]
