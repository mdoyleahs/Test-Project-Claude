"""
Custom permission classes for NPE-ERP.
"""

from rest_framework import permissions


class IsOwnerOrReadOnly(permissions.BasePermission):
    """
    Custom permission to only allow owners of an object to edit it.
    """

    def has_object_permission(self, request, view, obj):
        # Read permissions are allowed to any request
        if request.method in permissions.SAFE_METHODS:
            return True

        # Write permissions are only allowed to the owner of the object
        return obj.user == request.user


class IsStaffOrReadOnly(permissions.BasePermission):
    """
    Custom permission to only allow staff members to edit.
    """

    def has_permission(self, request, view):
        # Read permissions are allowed to any request
        if request.method in permissions.SAFE_METHODS:
            return True

        # Write permissions are only allowed to staff users
        return request.user and request.user.is_staff


class IsOwnerOrStaff(permissions.BasePermission):
    """
    Custom permission to only allow owners or staff to edit.
    """

    def has_object_permission(self, request, view, obj):
        # Staff can do anything
        if request.user and request.user.is_staff:
            return True

        # Owner can edit their own objects
        if hasattr(obj, 'user'):
            return obj.user == request.user
        elif hasattr(obj, 'created_by'):
            return obj.created_by == request.user

        return False


class IsVolunteerCoordinator(permissions.BasePermission):
    """
    Permission for volunteer coordinators.
    """

    def has_permission(self, request, view):
        return request.user and request.user.groups.filter(name='Volunteer Coordinators').exists()


class IsDonationManager(permissions.BasePermission):
    """
    Permission for donation managers.
    """

    def has_permission(self, request, view):
        return request.user and request.user.groups.filter(name='Donation Managers').exists()


class IsPantryManager(permissions.BasePermission):
    """
    Permission for pantry managers.
    """

    def has_permission(self, request, view):
        return request.user and request.user.groups.filter(name='Pantry Managers').exists()