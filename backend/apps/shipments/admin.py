from django.contrib import admin
from .models import Shipment, ShipmentEvent

class ShipmentEventInline(admin.TabularInline):
    model = ShipmentEvent
    extra = 0
    readonly_fields = ["previous_status", "new_status", "note", "location_label", "created_by", "created_at"]
    can_delete = False

@admin.register(Shipment)
class ShipmentAdmin(admin.ModelAdmin):
    list_display = ["tracking_number", "recipient_name", "customer", "status", "destination_city", "created_at"]
    search_fields = ["tracking_number", "recipient_name", "sender_name"]
    list_filter = ["status", "destination_country", "created_at"]
    readonly_fields = ["tracking_number", "created_at", "updated_at"]
    inlines = [ShipmentEventInline]

@admin.register(ShipmentEvent)
class ShipmentEventAdmin(admin.ModelAdmin):
    list_display = ["shipment", "new_status", "location_label", "created_by", "created_at"]
    list_filter = ["new_status", "created_at"]
    search_fields = ["shipment__tracking_number", "note"]
