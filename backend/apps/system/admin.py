"""
Django admin configuration for system app.
Enables staff to manage organization settings, integrations, and view audit logs.
"""

from django.contrib import admin
from .models import OrganizationSettings, Integration, AuditLog


@admin.register(OrganizationSettings)
class OrganizationSettingsAdmin(admin.ModelAdmin):
    """Admin interface for organization-wide settings (singleton)."""

    list_display = ['name', 'timezone', 'language', 'currency', 'phone', 'email', 'updated_at']
    readonly_fields = ['id', 'created_at', 'updated_at']

    fieldsets = (
        ('Organization Information', {
            'fields': ('name', 'logo_id', 'phone', 'email', 'website', 'address_id'),
            'description': 'Basic organization details and contact information.'
        }),
        ('Branding & Design', {
            'fields': (
                'primary_color',
                'secondary_color',
                'accent_color',
                'font_family',
                'heading_font_family'
            ),
            'description': 'Visual branding settings for the organization.'
        }),
        ('Regional Settings', {
            'fields': ('timezone', 'date_format', 'time_format', 'currency', 'language'),
            'description': 'Localization and regional preferences.'
        }),
        ('Social Media', {
            'fields': (
                'facebook_url',
                'twitter_url',
                'instagram_url',
                'youtube_url',
                'linkedin_url'
            ),
            'classes': ('collapse',),
            'description': 'Social media profile links.'
        }),
        ('System Information', {
            'fields': ('id', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

    def has_add_permission(self, request):
        """Prevent creating multiple settings records (singleton pattern)."""
        return not OrganizationSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        """Prevent deletion of settings record."""
        return False


@admin.register(Integration)
class IntegrationAdmin(admin.ModelAdmin):
    """Admin interface for managing third-party integrations."""

    list_display = ['name', 'type', 'enabled', 'status', 'last_sync', 'sync_frequency', 'updated_at']
    list_filter = ['type', 'enabled', 'status', 'last_sync', 'created_at']
    search_fields = ['name', 'type', 'error_message']
    readonly_fields = ['id', 'last_sync', 'created_at', 'updated_at']
    ordering = ['name']
    date_hierarchy = 'last_sync'

    fieldsets = (
        ('Integration Details', {
            'fields': ('name', 'type', 'enabled', 'status'),
            'description': 'Basic integration information and status.'
        }),
        ('Configuration', {
            'fields': ('config', 'sync_frequency'),
            'description': 'Integration-specific configuration (JSON format).'
        }),
        ('Sync Information', {
            'fields': ('last_sync', 'error_message'),
            'description': 'Synchronization status and error details.'
        }),
        ('System Information', {
            'fields': ('id', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

    actions = ['enable_integrations', 'disable_integrations', 'clear_errors']

    def enable_integrations(self, request, queryset):
        """Bulk action to enable selected integrations."""
        updated = queryset.update(enabled=True)
        self.message_user(request, f'{updated} integration(s) enabled.')
    enable_integrations.short_description = 'Enable selected integrations'

    def disable_integrations(self, request, queryset):
        """Bulk action to disable selected integrations."""
        updated = queryset.update(enabled=False)
        self.message_user(request, f'{updated} integration(s) disabled.')
    disable_integrations.short_description = 'Disable selected integrations'

    def clear_errors(self, request, queryset):
        """Bulk action to clear error messages."""
        updated = queryset.update(error_message=None)
        self.message_user(request, f'Cleared errors for {updated} integration(s).')
    clear_errors.short_description = 'Clear error messages'


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    """
    Admin interface for viewing audit logs (READ ONLY).
    Audit logs are system-generated and cannot be modified or deleted.
    """

    list_display = [
        'created_at',
        'table_name',
        'action',
        'user_id_display',
        'record_id_short',
        'ip_address'
    ]
    list_filter = ['table_name', 'action', 'created_at']
    search_fields = ['table_name', 'record_id', 'user_id', 'ip_address']
    readonly_fields = [
        'id',
        'table_name',
        'record_id',
        'action',
        'user_id',
        'old_values',
        'new_values',
        'ip_address',
        'user_agent',
        'created_at'
    ]
    ordering = ['-created_at']
    date_hierarchy = 'created_at'

    fieldsets = (
        ('Audit Information', {
            'fields': ('created_at', 'user_id', 'ip_address')
        }),
        ('Change Details', {
            'fields': ('table_name', 'record_id', 'action')
        }),
        ('Data Changes', {
            'fields': ('old_values', 'new_values'),
            'classes': ('collapse',),
            'description': 'JSON representation of old and new values.'
        }),
        ('Request Information', {
            'fields': ('user_agent',),
            'classes': ('collapse',)
        }),
        ('System Information', {
            'fields': ('id',),
            'classes': ('collapse',)
        }),
    )

    def record_id_short(self, obj):
        """Display shortened UUID for record_id."""
        return str(obj.record_id)[:8] + '...' if obj.record_id else '-'
    record_id_short.short_description = 'Record'

    def user_id_display(self, obj):
        """Display shortened UUID for user_id."""
        return str(obj.user_id)[:8] + '...' if obj.user_id else '-'
    user_id_display.short_description = 'User'

    def has_add_permission(self, request):
        """Prevent manual creation of audit logs (system-generated only)."""
        return False

    def has_change_permission(self, request, obj=None):
        """Prevent modification of audit logs (read-only)."""
        return False

    def has_delete_permission(self, request, obj=None):
        """Prevent deletion of audit logs (permanent record)."""
        return False
