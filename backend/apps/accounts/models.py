from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    class Role(models.TextChoices):
        ADMIN = "admin", "Administrator"
        OPERATIONS = "operations", "Operations Manager"
        CUSTOMER = "customer", "Customer"

    role = models.CharField(max_length=20, choices=Role.choices, default=Role.CUSTOMER)

    @property
    def display_name(self) -> str:
        return self.get_full_name().strip() or self.username

    def __str__(self) -> str:
        return self.display_name
