"""
Django admin configuration for rbac (Role-Based Access Control) app.
Enables staff to configure roles, permissions, and role-permission associations.
"""

from django.contrib import admin
from .models import Role, Permission, RolePermission


@admin.register(Role)
class RoleAdmin(admin.ModelAdmin):
    """Admin interface for managing user roles."""

    list_display = ['name', 'description', 'is_active', 'permission_count', 'created_at', 'updated_at']
    list_filter = ['is_active', 'created_at', 'updated_at']
    search_fields = ['name', 'description']
    readonly_fields = ['id', 'created_at', 'updated_at']
    ordering = ['name']

    fieldsets = (
        ('Role Information', {
            'fields': ('name', 'description', 'is_active')
        }),
        ('System Information', {
            'fields': ('id', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

    def permission_count(self, obj):
        """Display count of permissions assigned to this role."""
        return obj.role_permissions.count()
    permission_count.short_description = 'Permissions'

    def get_queryset(self, request):
        """Optimize query performance with prefetch_related."""
        qs = super().get_queryset(request)
        return qs.prefetch_related('role_permissions')


@admin.register(Permission)
class PermissionAdmin(admin.ModelAdmin):
    """Admin interface for managing permissions."""

    list_display = ['name', 'resource', 'action', 'is_active', 'created_at', 'updated_at']
    list_filter = ['resource', 'action', 'is_active', 'created_at', 'updated_at']
    search_fields = ['name', 'description']
    readonly_fields = ['id', 'created_at', 'updated_at']
    ordering = ['resource', 'action', 'name']

    fieldsets = (
        ('Permission Details', {
            'fields': ('name', 'description', 'resource', 'action', 'is_active')
        }),
        ('System Information', {
            'fields': ('id', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

    def get_form(self, request, obj=None, **kwargs):
        """Customize form to show dropdown choices for resource and action."""
        form = super().get_form(request, obj, **kwargs)
        return form


@admin.register(RolePermission)
class RolePermissionAdmin(admin.ModelAdmin):
    """Admin interface for managing role-permission associations."""

    list_display = ['role', 'permission', 'granted_by_display', 'granted_at', 'created_at']
    list_filter = ['role', 'granted_at', 'created_at']
    search_fields = ['role__name', 'permission__name']
    readonly_fields = ['id', 'granted_by', 'granted_at', 'created_at']
    raw_id_fields = ['role', 'permission']
    ordering = ['role__name', 'permission__name']
    date_hierarchy = 'granted_at'

    fieldsets = (
        ('Association', {
            'fields': ('role', 'permission'),
            'description': 'Associate a permission with a role.'
        }),
        ('Grant Information', {
            'fields': ('granted_by', 'granted_at'),
            'description': 'Tracking information for who granted this permission and when.'
        }),
        ('System Information', {
            'fields': ('id', 'created_at'),
            'classes': ('collapse',)
        }),
    )

    def granted_by_display(self, obj):
        """Display granted_by UUID (stored as UUID field, not FK)."""
        if obj.granted_by:
            return str(obj.granted_by)[:8] + '...'
        return '-'
    granted_by_display.short_description = 'Granted By'

    def save_model(self, request, obj, form, change):
        """Auto-populate granted_by with current user's UUID on creation."""
        if not change:  # Only set on creation
            obj.granted_by = request.user.id
        super().save_model(request, obj, form, change)

    def get_queryset(self, request):
        """Optimize query performance with select_related."""
        qs = super().get_queryset(request)
        return qs.select_related('role', 'permission')
