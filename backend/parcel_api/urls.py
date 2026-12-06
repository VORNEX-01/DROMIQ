from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from apps.accounts.views import CurrentUserView
from apps.analytics.views import DashboardSummaryView
from apps.customers.views import CustomerViewSet
from apps.fleet.views import DriverViewSet, VehicleViewSet
from apps.notifications.views import NotificationViewSet
from apps.inquiries.views import InquiryCreateView
from apps.routes.views import RouteViewSet
from apps.shipments.views import ShipmentViewSet, PublicTrackingView

router = DefaultRouter()
router.register("shipments", ShipmentViewSet, basename="shipment")
router.register("customers", CustomerViewSet, basename="customer")
router.register("drivers", DriverViewSet, basename="driver")
router.register("vehicles", VehicleViewSet, basename="vehicle")
router.register("routes", RouteViewSet, basename="route")
router.register("notifications", NotificationViewSet, basename="notification")

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/health/", lambda request: JsonResponse({"status": "ok", "service": "parcel-api"})),
    path("api/auth/token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("api/auth/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("api/auth/me/", CurrentUserView.as_view(), name="current_user"),
    path("api/dashboard/summary/", DashboardSummaryView.as_view(), name="dashboard_summary"),
    path("api/track/<str:tracking_number>/", PublicTrackingView.as_view(), name="public_tracking"),
    path("api/inquiries/", InquiryCreateView.as_view(), name="public_inquiry"),
    path("api/", include(router.urls)),
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="swagger-ui"),
]
