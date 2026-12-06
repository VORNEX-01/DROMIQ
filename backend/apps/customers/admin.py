from django.contrib import admin
from .models import Customer

@admin.register(Customer)
class CustomerAdmin(admin.ModelAdmin):
    list_display = ["contact_name", "company_name", "email", "phone", "is_active", "created_at"]
    search_fields = ["contact_name", "company_name", "email", "phone"]
    list_filter = ["is_active"]
