from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Customer

User = get_user_model()


class CustomerAPITests(APITestCase):
    def setUp(self):
        self.operator = User.objects.create_user(username="customer-operator", password="test-password-123", role=User.Role.OPERATIONS)
        self.client.force_authenticate(user=self.operator)

    def test_operations_user_can_create_and_update_customer(self):
        response = self.client.post("/api/customers/", {
            "company_name": "Northstar Logistics",
            "contact_name": "Morgan Lee",
            "email": "morgan@example.test",
            "phone": "+31123456789",
            "address": "Amsterdam",
            "is_active": True,
        }, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        customer_id = response.data["id"]
        update = self.client.patch(f"/api/customers/{customer_id}/", {"phone": "+31987654321"}, format="json")
        self.assertEqual(update.status_code, status.HTTP_200_OK)
        self.assertEqual(update.data["phone"], "+31987654321")

    def test_customer_directory_requires_operations_permission(self):
        customer_user = User.objects.create_user(username="customer-account", password="test-password-123", role=User.Role.CUSTOMER)
        self.client.force_authenticate(user=customer_user)
        response = self.client.get("/api/customers/")
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
