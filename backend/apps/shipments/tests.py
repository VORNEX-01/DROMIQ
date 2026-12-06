from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from apps.customers.models import Customer
from .models import Shipment, ShipmentEvent

User = get_user_model()


class ShipmentAPITests(APITestCase):
    def setUp(self):
        self.customer_user = User.objects.create_user(
            username="customer-one",
            password="test-password-123",
            role=User.Role.CUSTOMER,
        )
        self.customer = Customer.objects.create(
            user=self.customer_user,
            contact_name="Customer One",
            company_name="Northstar Freight",
            email="one@example.test",
        )
        self.other_customer = Customer.objects.create(
            contact_name="Customer Two",
            company_name="Southline Cargo",
            email="two@example.test",
        )
        self.shipment = Shipment.objects.create(
            tracking_number="PRC-TEST000001",
            customer=self.customer,
            sender_name="Northstar Freight",
            recipient_name="Recipient One",
            origin_address="Origin depot",
            origin_city="Amsterdam",
            origin_country="Netherlands",
            destination_address="Destination depot",
            destination_city="Rotterdam",
            destination_country="Netherlands",
            status=Shipment.Status.IN_TRANSIT,
        )
        self.other_shipment = Shipment.objects.create(
            tracking_number="PRC-TEST000002",
            customer=self.other_customer,
            sender_name="Southline Cargo",
            recipient_name="Recipient Two",
            origin_address="Origin depot",
            origin_city="Utrecht",
            origin_country="Netherlands",
            destination_address="Destination depot",
            destination_city="Antwerp",
            destination_country="Belgium",
            status=Shipment.Status.PENDING,
        )

    def test_public_tracking_is_available_without_authentication(self):
        response = self.client.get(
            reverse("public_tracking", kwargs={"tracking_number": self.shipment.tracking_number})
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["tracking_number"], self.shipment.tracking_number)
        self.assertNotIn("recipient_name", response.data)
        self.assertNotIn("sender_name", response.data)

    def test_customer_can_only_list_own_shipments(self):
        self.client.force_authenticate(user=self.customer_user)
        response = self.client.get("/api/shipments/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        tracking_numbers = {row["tracking_number"] for row in response.data["results"]}
        self.assertEqual(tracking_numbers, {self.shipment.tracking_number})

    def test_customer_cannot_create_shipment(self):
        self.client.force_authenticate(user=self.customer_user)
        response = self.client.post(
            "/api/shipments/",
            {
                "customer": self.customer.id,
                "sender_name": "Northstar Freight",
                "recipient_name": "New Recipient",
                "origin_address": "Origin depot",
                "origin_city": "Amsterdam",
                "origin_country": "Netherlands",
                "destination_address": "Destination depot",
                "destination_city": "The Hague",
                "destination_country": "Netherlands",
                "weight_kg": "2.50",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_operations_user_can_create_shipment_and_initial_event(self):
        operations_user = User.objects.create_user(
            username="operations-one",
            password="test-password-123",
            role=User.Role.OPERATIONS,
        )
        self.client.force_authenticate(user=operations_user)
        response = self.client.post(
            "/api/shipments/",
            {
                "customer": self.customer.id,
                "sender_name": "Northstar Freight",
                "recipient_name": "New Recipient",
                "origin_address": "Origin depot",
                "origin_city": "Amsterdam",
                "origin_country": "Netherlands",
                "destination_address": "Destination depot",
                "destination_city": "The Hague",
                "destination_country": "Netherlands",
                "weight_kg": "2.50",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        created = Shipment.objects.get(tracking_number=response.data["tracking_number"])
        self.assertTrue(ShipmentEvent.objects.filter(shipment=created, new_status=created.status).exists())


    def test_customer_with_shipments_cannot_be_deleted(self):
        operations_user = User.objects.create_user(
            username="operations-delete",
            password="test-password-123",
            role=User.Role.OPERATIONS,
        )
        self.client.force_authenticate(user=operations_user)
        response = self.client.delete(f"/api/customers/{self.customer.id}/")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertTrue(Customer.objects.filter(id=self.customer.id).exists())

    def test_dashboard_summary_requires_authentication(self):
        response = self.client.get("/api/dashboard/summary/")
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
