"""
Django admin configuration for contact app.
Enables staff to view and manage contact form inquiries and communication settings.
"""

from django.contrib import admin
from django.utils import timezone
from .models import ContactInquiry, CommunicationSettings


@admin.register(ContactInquiry)
class ContactInquiryAdmin(admin.ModelAdmin):
    """Admin interface for managing contact form inquiries."""

    list_display = [
        'person_name',
        'email',
        'phone',
        'preferred_contact_method',
        'status',
        'created_at',
        'contacted_by',
        'contacted_at'
    ]
    list_filter = [
        'status',
        'preferred_contact_method',
        'best_time_to_contact',
        'captcha_verified',
        'consent_given',
        'created_at'
    ]
    search_fields = [
        'person__first_name',
        'person__last_name',
        'person__email',
        'person__phone',
        'message',
        'notes'
    ]
    readonly_fields = [
        'id',
        'created_at',
        'updated_at',
        'person',
        'address',
        'captcha_verified',
        'consent_given',
        'message',
        'preferred_contact_method',
        'best_time_to_contact'
    ]
    ordering = ['-created_at']
    date_hierarchy = 'created_at'

    fieldsets = (
        ('Contact Information', {
            'fields': (
                'person',
                'address',
                'preferred_contact_method',
                'best_time_to_contact'
            )
        }),
        ('Inquiry Details', {
            'fields': (
                'message',
                'captcha_verified',
                'consent_given'
            )
        }),
        ('Status & Response', {
            'fields': (
                'status',
                'contacted_by',
                'contacted_at',
                'notes'
            )
        }),
        ('System Information', {
            'fields': ('id', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

    actions = ['mark_as_in_progress', 'mark_as_responded', 'mark_as_closed']

    def person_name(self, obj):
        """Display full name from related person."""
        return f"{obj.person.first_name} {obj.person.last_name}"
    person_name.short_description = 'Name'
    person_name.admin_order_field = 'person__last_name'

    def email(self, obj):
        """Display email from related person."""
        return obj.person.email or '-'
    email.short_description = 'Email'
    email.admin_order_field = 'person__email'

    def phone(self, obj):
        """Display phone from related person."""
        return obj.person.phone or '-'
    phone.short_description = 'Phone'
    phone.admin_order_field = 'person__phone'

    def mark_as_in_progress(self, request, queryset):
        """Bulk action to mark inquiries as in progress."""
        updated = queryset.filter(status='new').update(
            status='in_progress',
            contacted_by=request.user,
            contacted_at=timezone.now()
        )
        self.message_user(request, f'{updated} inquiry(ies) marked as in progress.')
    mark_as_in_progress.short_description = 'Mark selected as in progress'

    def mark_as_responded(self, request, queryset):
        """Bulk action to mark inquiries as responded."""
        updated = queryset.exclude(status__in=['responded', 'closed']).update(
            status='responded',
            contacted_by=request.user,
            contacted_at=timezone.now()
        )
        self.message_user(request, f'{updated} inquiry(ies) marked as responded.')
    mark_as_responded.short_description = 'Mark selected as responded'

    def mark_as_closed(self, request, queryset):
        """Bulk action to mark inquiries as closed."""
        updated = queryset.exclude(status='closed').update(status='closed')
        self.message_user(request, f'{updated} inquiry(ies) marked as closed.')
    mark_as_closed.short_description = 'Mark selected as closed'

    def get_queryset(self, request):
        """Optimize query performance with select_related."""
        queryset = super().get_queryset(request)
        return queryset.select_related('person', 'address', 'contacted_by')


@admin.register(CommunicationSettings)
class CommunicationSettingsAdmin(admin.ModelAdmin):
    """Admin interface for system-wide communication settings (singleton)."""

    list_display = [
        'email_provider',
        'email_from_address',
        'sms_provider',
        'sms_from_number',
        'email_notifications_enabled',
        'sms_notifications_enabled',
        'push_notifications_enabled'
    ]
    readonly_fields = ['id', 'created_at', 'updated_at']

    fieldsets = (
        ('Email Configuration', {
            'fields': (
                'email_provider',
                'email_from_address',
                'email_from_name',
                'email_reply_to',
                'smtp_host',
                'smtp_port',
                'smtp_username',
                'smtp_password_encrypted'
            ),
            'description': 'Configure email delivery settings for system notifications.'
        }),
        ('SMS Configuration', {
            'fields': (
                'sms_provider',
                'sms_from_number',
                'sms_api_key_encrypted'
            ),
            'description': 'Configure SMS/text message delivery settings.'
        }),
        ('Notification Toggles', {
            'fields': (
                'push_notifications_enabled',
                'email_notifications_enabled',
                'sms_notifications_enabled'
            ),
            'description': 'Enable or disable notification channels system-wide.'
        }),
        ('System Information', {
            'fields': ('id', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

    def has_add_permission(self, request):
        """Prevent creating multiple settings records (singleton pattern)."""
        return not CommunicationSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        """Prevent deletion of settings record."""
        return False
