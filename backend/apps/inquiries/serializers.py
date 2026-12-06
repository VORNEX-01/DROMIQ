from rest_framework import serializers
from .models import Inquiry


class InquiryCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Inquiry
        fields = ["id", "email", "company", "need", "message", "created_at"]
        read_only_fields = ["id", "created_at"]

    def validate_company(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Company name is required.")
        return value

    def validate_message(self, value):
        return value.strip()
