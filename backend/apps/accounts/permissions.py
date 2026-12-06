from rest_framework.permissions import BasePermission


class IsOperationsUser(BasePermission):
    message = "You do not have permission to perform this operation."

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user and user.is_authenticated
            and (user.is_superuser or user.role in {"admin", "operations"})
        )


class IsAdministrator(BasePermission):
    message = "Administrator access is required."

    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and (user.is_superuser or user.role == "admin"))
