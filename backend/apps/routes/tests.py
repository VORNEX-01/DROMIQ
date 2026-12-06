from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

from apps.fleet.models import Driver, Vehicle
from .models import Route

User = get_user_model()


class RouteAPITests(APITestCase):
    def setUp(self):
        self.operator = User.objects.create_user(username="route-operator", password="test-password-123", role=User.Role.OPERATIONS)
        self.client.force_authenticate(user=self.operator)
        self.driver = Driver.objects.create(full_name="Jordan Smith", phone="+31111111111", license_number="ROUTE-DRIVER-01")
        self.vehicle = Vehicle.objects.create(vehicle_code="ROUTE-VAN-01", vehicle_type=Vehicle.VehicleType.VAN)

    def test_operations_user_can_create_route_with_fleet_assignments(self):
        response = self.client.post("/api/routes/", {
            "route_code": "RT-TEST-001",
            "name": "Amsterdam Central",
            "status": "planned",
            "driver": self.driver.id,
            "vehicle": self.vehicle.id,
            "scheduled_date": "2026-12-10",
        }, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        route = Route.objects.get(route_code="RT-TEST-001")
        self.assertEqual(route.driver_id, self.driver.id)
        self.assertEqual(route.vehicle_id, self.vehicle.id)
        self.assertEqual(response.data["driver_name"], self.driver.full_name)
        self.assertEqual(response.data["vehicle_code"], self.vehicle.vehicle_code)

    def test_route_code_must_be_unique(self):
        Route.objects.create(route_code="RT-UNIQUE-01", name="Existing route")
        response = self.client.post("/api/routes/", {
            "route_code": "RT-UNIQUE-01",
            "name": "Duplicate route",
        }, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
