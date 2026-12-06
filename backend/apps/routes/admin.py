from django.contrib import admin
from .models import Route, RouteStop

class RouteStopInline(admin.TabularInline):
    model = RouteStop
    extra = 0

@admin.register(Route)
class RouteAdmin(admin.ModelAdmin):
    list_display = ["route_code", "name", "status", "driver", "vehicle", "scheduled_date"]
    search_fields = ["route_code", "name"]
    list_filter = ["status", "scheduled_date"]
    inlines = [RouteStopInline]
