from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Notification

User = get_user_model()


class NotificationAPITests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username="notice-owner", password="test-password-123", role=User.Role.OPERATIONS)
        self.other_user = User.objects.create_user(username="notice-other", password="test-password-123", role=User.Role.OPERATIONS)
        self.notice = Notification.objects.create(user=self.user, title="Shipment delayed", message="A shipment requires review.")
        self.other_notice = Notification.objects.create(user=self.other_user, title="Private notice", message="This belongs to another user.")

    def test_user_only_sees_own_notifications(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.get("/api/notifications/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual([item["id"] for item in response.data["results"]], [self.notice.id])

    def test_user_can_mark_own_notification_as_read(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.patch(f"/api/notifications/{self.notice.id}/", {"is_read": True}, format="json")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.notice.refresh_from_db()
        self.assertTrue(self.notice.is_read)

    def test_user_cannot_update_another_users_notification(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.patch(f"/api/notifications/{self.other_notice.id}/", {"is_read": True}, format="json")
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
