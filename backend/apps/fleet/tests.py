from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Driver, Vehicle

User = get_user_model()


class FleetAPITests(APITestCase):
    def setUp(self):
        self.operator = User.objects.create_user(username="fleet-operator", password="test-password-123", role=User.Role.OPERATIONS)
        self.client.force_authenticate(user=self.operator)

    def test_operations_user_can_create_driver_and_vehicle(self):
        driver_response = self.client.post("/api/drivers/", {
            "full_name": "Alex Morgan",
            "email": "alex@example.test",
            "phone": "+31123456789",
            "license_number": "NL-DRIVER-009",
            "status": "available",
        }, format="json")
        self.assertEqual(driver_response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(Driver.objects.filter(license_number="NL-DRIVER-009").exists())

        vehicle_response = self.client.post("/api/vehicles/", {
            "vehicle_code": "VAN-009",
            "plate_number": "NL-AB-009",
            "vehicle_type": "van",
            "make_model": "Electric van",
            "capacity_kg": "1200.00",
            "status": "available",
        }, format="json")
        self.assertEqual(vehicle_response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(Vehicle.objects.filter(vehicle_code="VAN-009").exists())

    def test_duplicate_vehicle_code_is_rejected(self):
        Vehicle.objects.create(vehicle_code="VAN-DUPLICATE")
        response = self.client.post("/api/vehicles/", {"vehicle_code": "VAN-DUPLICATE"}, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
