"""
Django admin configuration for partners app.
Enables staff to manage partner/sponsor organizations for website display.
"""

from django.contrib import admin
from django.utils.html import format_html
from .models import Partners


@admin.register(Partners)
class PartnerAdmin(admin.ModelAdmin):
    """Admin interface for managing partner organizations."""

    list_display = [
        'name',
        'partner_type',
        'logo_preview',
        'is_active',
        'display_on_website',
        'display_order',
        'partnership_dates'
    ]
    list_filter = ['partner_type', 'is_active', 'display_on_website', 'partnership_start_date']
    search_fields = ['name', 'description', 'website', 'notes']
    readonly_fields = ['id', 'logo_display', 'created_by', 'updated_by', 'created_at', 'updated_at']
    ordering = ['display_order', 'name']

    fieldsets = (
        ('Partner Information', {
            'fields': ('name', 'description', 'partner_type', 'partner_logo_id', 'logo_display', 'website')
        }),
        ('Contact Details', {
            'fields': ('contact_name_id',),
            'description': 'Contact person for this partner (Person ID from persons table).'
        }),
        ('Display Settings', {
            'fields': ('is_active', 'display_on_website', 'display_order'),
            'description': 'Control partner visibility and ordering on website.'
        }),
        ('Partnership Timeline', {
            'fields': ('partnership_start_date', 'partnership_end_date'),
            'classes': ('collapse',)
        }),
        ('Additional Information', {
            'fields': ('notes',),
            'classes': ('collapse',)
        }),
        ('System Information', {
            'fields': ('id', 'created_by', 'updated_by', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

    actions = ['activate_partners', 'deactivate_partners', 'show_on_website', 'hide_from_website']

    def logo_preview(self, obj):
        """Display small logo preview in list view."""
        if obj.partner_logo_id:
            # Note: Would need to query ImageLibrary to get blob_url
            # For now, show placeholder or ID
            return str(obj.partner_logo_id)[:8] + '...'
        return '-'
    logo_preview.short_description = 'Logo'

    def logo_display(self, obj):
        """Display logo preview in detail view."""
        if obj.partner_logo_id:
            return f"Logo ID: {obj.partner_logo_id}"
        return 'No logo uploaded'
    logo_display.short_description = 'Logo Preview'

    def partnership_dates(self, obj):
        """Display partnership date range."""
        if obj.partnership_start_date and obj.partnership_end_date:
            return f"{obj.partnership_start_date} to {obj.partnership_end_date}"
        elif obj.partnership_start_date:
            return f"Since {obj.partnership_start_date}"
        return '-'
    partnership_dates.short_description = 'Partnership Period'

    def activate_partners(self, request, queryset):
        """Bulk action to activate partners."""
        updated = queryset.update(is_active=True, updated_by=request.user.id)
        self.message_user(request, f'{updated} partner(s) activated.')
    activate_partners.short_description = 'Activate selected partners'

    def deactivate_partners(self, request, queryset):
        """Bulk action to deactivate partners."""
        updated = queryset.update(is_active=False, updated_by=request.user.id)
        self.message_user(request, f'{updated} partner(s) deactivated.')
    deactivate_partners.short_description = 'Deactivate selected partners'

    def show_on_website(self, request, queryset):
        """Bulk action to show partners on website."""
        updated = queryset.update(display_on_website=True, updated_by=request.user.id)
        self.message_user(request, f'{updated} partner(s) will now display on website.')
    show_on_website.short_description = 'Show on website'

    def hide_from_website(self, request, queryset):
        """Bulk action to hide partners from website."""
        updated = queryset.update(display_on_website=False, updated_by=request.user.id)
        self.message_user(request, f'{updated} partner(s) hidden from website.')
    hide_from_website.short_description = 'Hide from website'

    def save_model(self, request, obj, form, change):
        """Auto-populate created_by and updated_by with current user ID."""
        if not change:  # On creation
            obj.created_by = request.user.id
        obj.updated_by = request.user.id
        super().save_model(request, obj, form, change)
