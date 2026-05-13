"""
Django admin configuration for waivers app.
Enables staff to manage waiver templates, view submissions, and configure settings for legal compliance.
"""

from django.contrib import admin
from django.utils.html import format_html
from .models import WaiverSettings, WaiverTemplates, WaiverSubmissions


@admin.register(WaiverSettings)
class WaiverSettingsAdmin(admin.ModelAdmin):
    """Admin interface for waiver settings (singleton)."""

    list_display = [
        'waiver_expiration_days',
        'send_expiration_reminder',
        'reminder_days_before_expiration',
        'updated_at'
    ]
    readonly_fields = ['id', 'updated_by', 'updated_at']

    fieldsets = (
        ('Expiration Settings', {
            'fields': (
                'waiver_expiration_days',
                'send_expiration_reminder',
                'reminder_days_before_expiration'
            ),
            'description': 'Configure waiver expiration and reminder settings.'
        }),
        ('System Information', {
            'fields': ('id', 'updated_by', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

    def has_add_permission(self, request):
        """Prevent creating multiple settings records (singleton pattern)."""
        return not WaiverSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        """Prevent deletion of settings record."""
        return False

    def save_model(self, request, obj, form, change):
        """Auto-populate updated_by with current user."""
        obj.updated_by = request.user
        super().save_model(request, obj, form, change)


@admin.register(WaiverTemplates)
class WaiverTemplateAdmin(admin.ModelAdmin):
    """Admin interface for managing waiver templates with version control."""

    list_display = [
        'title',
        'waiver_type',
        'version',
        'is_active',
        'effective_date',
        'created_at'
    ]
    list_filter = ['waiver_type', 'is_active', 'effective_date', 'created_at']
    search_fields = ['title', 'content']
    readonly_fields = [
        'id',
        'created_by',
        'updated_by',
        'created_at',
        'updated_at',
        'content_preview'
    ]
    ordering = ['-version', '-created_at']

    fieldsets = (
        ('Template Details', {
            'fields': ('waiver_type', 'title', 'version', 'is_active', 'effective_date')
        }),
        ('Content', {
            'fields': ('content', 'content_preview'),
            'description': 'Waiver legal content (HTML supported).'
        }),
        ('System Information', {
            'fields': ('id', 'created_by', 'updated_by', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

    actions = ['activate_templates', 'deactivate_templates']

    def content_preview(self, obj):
        """Display formatted content preview."""
        if obj.content:
            preview = obj.content[:500] + '...' if len(obj.content) > 500 else obj.content
            return format_html(
                '<div style="padding: 10px; background: #f5f5f5; border-radius: 4px; max-height: 300px; overflow-y: auto; white-space: pre-wrap;">{}</div>',
                preview
            )
        return '-'
    content_preview.short_description = 'Content Preview'

    def activate_templates(self, request, queryset):
        """
        Bulk action to activate templates.
        Deactivates all other templates of the same type to ensure only one active template per type.
        """
        for template in queryset:
            # Deactivate all templates of the same type
            WaiverTemplates.objects.filter(waiver_type=template.waiver_type).update(is_active=False)
            # Activate this template
            template.is_active = True
            template.updated_by = request.user
            template.save()

        count = queryset.count()
        self.message_user(
            request,
            f'{count} template(s) activated. Other templates of the same type were deactivated.'
        )
    activate_templates.short_description = 'Activate selected templates (deactivates others of same type)'

    def deactivate_templates(self, request, queryset):
        """Bulk action to deactivate templates."""
        for template in queryset:
            template.is_active = False
            template.updated_by = request.user
            template.save()

        count = queryset.count()
        self.message_user(request, f'{count} template(s) deactivated.')
    deactivate_templates.short_description = 'Deactivate selected templates'

    def save_model(self, request, obj, form, change):
        """Auto-populate created_by and updated_by with current user."""
        if not change:  # On creation
            obj.created_by = request.user
        obj.updated_by = request.user
        super().save_model(request, obj, form, change)


@admin.register(WaiverSubmissions)
class WaiverSubmissionAdmin(admin.ModelAdmin):
    """
    Admin interface for viewing waiver submissions (READ ONLY).
    Waiver submissions are legal documents and must remain immutable for compliance.
    """

    list_display = [
        'signer_name',
        'template_type',
        'signed_for',
        'signed_at',
        'expires_at',
        'expiration_status'
    ]
    list_filter = ['template__waiver_type', 'is_expired', 'signed_at', 'expires_at']
    search_fields = [
        'user__email',
        'household_member__person__first_name',
        'household_member__person__last_name',
        'ip_address'
    ]
    readonly_fields = [
        'id',
        'template',
        'user',
        'household_member',
        'signed_pdf_url',
        'signature_image_url',
        'signature_data',
        'signed_at',
        'expires_at',
        'is_expired',
        'ip_address',
        'user_agent',
        'created_at',
        'signature_preview'
    ]
    date_hierarchy = 'signed_at'
    ordering = ['-signed_at']

    fieldsets = (
        ('Waiver Information', {
            'fields': ('template', 'user', 'household_member')
        }),
        ('Signature', {
            'fields': (
                'signature_preview',
                'signed_pdf_url',
                'signature_image_url',
                'signature_data'
            ),
            'description': 'Signature data and signed PDF document.'
        }),
        ('Timestamps & Expiration', {
            'fields': ('signed_at', 'expires_at', 'is_expired')
        }),
        ('Legal Compliance', {
            'fields': ('ip_address', 'user_agent'),
            'classes': ('collapse',),
            'description': 'Request information for legal compliance and audit trail.'
        }),
        ('System Information', {
            'fields': ('id', 'created_at'),
            'classes': ('collapse',)
        }),
    )

    actions = ['mark_expired', 'mark_not_expired']

    def signer_name(self, obj):
        """Display signer name (parent/guardian for minors)."""
        if obj.household_member:
            try:
                person = obj.household_member.person
                return f"{person.first_name} {person.last_name} (Minor)"
            except AttributeError:
                return "Minor (Person data unavailable)"
        return obj.user.email if obj.user else '-'
    signer_name.short_description = 'Signed By'

    def template_type(self, obj):
        """Display waiver type (adult/minor)."""
        return obj.template.waiver_type
    template_type.short_description = 'Type'
    template_type.admin_order_field = 'template__waiver_type'

    def signed_for(self, obj):
        """Display whether waiver is for self or minor."""
        if obj.household_member:
            return 'Minor (signed by parent/guardian)'
        return 'Self'
    signed_for.short_description = 'For'

    def expiration_status(self, obj):
        """Display color-coded expiration status."""
        if obj.is_expired:
            return format_html('<span style="color: red; font-weight: bold;">EXPIRED</span>')

        from django.utils import timezone
        days_until_expiry = (obj.expires_at - timezone.now()).days

        if days_until_expiry <= 30:
            return format_html(
                '<span style="color: orange; font-weight: bold;">Expires in {} days</span>',
                days_until_expiry
            )
        return format_html('<span style="color: green;">Valid ({} days)</span>', days_until_expiry)
    expiration_status.short_description = 'Status'

    def signature_preview(self, obj):
        """Display signature image preview."""
        if obj.signature_image_url:
            return format_html(
                '<img src="{}" style="max-width: 300px; border: 1px solid #ddd; padding: 5px; background: white;" />',
                obj.signature_image_url
            )
        return '-'
    signature_preview.short_description = 'Signature Preview'

    def mark_expired(self, request, queryset):
        """Bulk action to manually mark waivers as expired."""
        updated = queryset.update(is_expired=True)
        self.message_user(request, f'{updated} submission(s) marked as expired.')
    mark_expired.short_description = 'Mark as expired'

    def mark_not_expired(self, request, queryset):
        """Bulk action to manually mark waivers as not expired."""
        updated = queryset.update(is_expired=False)
        self.message_user(request, f'{updated} submission(s) marked as not expired.')
    mark_not_expired.short_description = 'Mark as not expired'

    def has_add_permission(self, request):
        """Prevent manual creation of waivers (submitted through application)."""
        return False

    def has_change_permission(self, request, obj=None):
        """Prevent modification of waivers (immutable for legal compliance)."""
        return False

    def has_delete_permission(self, request, obj=None):
        """Allow deletion for superusers only (extreme cases for legal compliance)."""
        return request.user.is_superuser

    def get_queryset(self, request):
        """Optimize query performance with select_related."""
        qs = super().get_queryset(request)
        return qs.select_related('template', 'user', 'household_member__person')
