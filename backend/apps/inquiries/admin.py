from django.contrib import admin
from .models import Inquiry


@admin.register(Inquiry)
class InquiryAdmin(admin.ModelAdmin):
    list_display = ["company", "email", "need", "status", "created_at"]
    list_filter = ["status", "need", "created_at"]
    search_fields = ["company", "email", "message"]
    readonly_fields = ["created_at"]
