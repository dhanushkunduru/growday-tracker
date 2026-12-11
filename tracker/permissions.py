from rest_framework import permissions


class CategoryPermission(permissions.BasePermission):
    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        if request.method in permissions.SAFE_METHODS or user.is_superuser:
            return True
        return user.role == 'employee'

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        if request.user.is_superuser:
            return True
        return (
            request.user.role == 'employee'
            and not obj.is_default
            and obj.created_by_id == request.user.id
        )


class IsEmployeeOrManagerReadOnly(permissions.BasePermission):
    """
    Custom permission:
    - Employees can perform CRUD operations on their own worklogs/topics.
    - Managers have read-only access (GET, HEAD, OPTIONS) by default.
    - Managers cannot create, update, or delete worklog entries.
    """

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        
        # Read operations allowed for all authenticated users (both Employee & Manager)
        if request.method in permissions.SAFE_METHODS:
            return True

        # Write operations only allowed for employee or admin
        if request.user.role == 'manager' and not request.user.is_superuser:
            return False

        return True

    def has_object_permission(self, request, view, obj):
        # Safe methods: allow read
        if request.method in permissions.SAFE_METHODS:
            return True

        # Managers cannot edit or delete
        if request.user.role == 'manager' and not request.user.is_superuser:
            return False

        # Employees can only edit/delete their own objects
        if hasattr(obj, 'user'):
            return obj.user == request.user or request.user.is_superuser

        return True


class IsManagerOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated
