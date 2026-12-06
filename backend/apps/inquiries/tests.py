from rest_framework import status
from rest_framework.test import APITestCase

from .models import Inquiry


class PublicInquiryTests(APITestCase):
    def test_public_visitor_can_submit_an_inquiry(self):
        response = self.client.post("/api/inquiries/", {
            "email": "ops@example.test",
            "company": "Northstar Freight",
            "need": "fleet",
            "message": "We need better route visibility.",
        }, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Inquiry.objects.count(), 1)
        self.assertEqual(Inquiry.objects.first().company, "Northstar Freight")

    def test_company_is_required(self):
        response = self.client.post("/api/inquiries/", {
            "email": "ops@example.test",
            "company": "  ",
            "need": "tracking",
        }, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(Inquiry.objects.count(), 0)

    def test_invalid_need_is_rejected(self):
        response = self.client.post("/api/inquiries/", {
            "email": "ops@example.test",
            "company": "Northstar Freight",
            "need": "unrecognized",
        }, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
