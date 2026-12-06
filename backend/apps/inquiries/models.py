from django.db import models


class Inquiry(models.Model):
    class Need(models.TextChoices):
        TRACKING = "tracking", "Shipment visibility"
        FLEET = "fleet", "Fleet and route operations"
        INTEGRATION = "integration", "Platform integration"
        OTHER = "other", "Something else"

    class Status(models.TextChoices):
        NEW = "new", "New"
        CONTACTED = "contacted", "Contacted"
        CLOSED = "closed", "Closed"

    email = models.EmailField()
    company = models.CharField(max_length=180)
    need = models.CharField(max_length=24, choices=Need.choices, default=Need.TRACKING)
    message = models.CharField(max_length=1000, blank=True)
    status = models.CharField(max_length=16, choices=Status.choices, default=Status.NEW, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.company} — {self.email}"
