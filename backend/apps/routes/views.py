from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from apps.accounts.permissions import IsOperationsUser
from .models import Route
from .serializers import RouteSerializer


class RouteViewSet(viewsets.ModelViewSet):
    serializer_class = RouteSerializer
    permission_classes = [IsAuthenticated, IsOperationsUser]
    queryset = Route.objects.select_related("driver", "vehicle").prefetch_related("stops")
    search_fields = ["route_code", "name"]
    filterset_fields = ["status", "driver", "vehicle", "scheduled_date"]
    ordering_fields = ["created_at", "scheduled_date", "name"]
