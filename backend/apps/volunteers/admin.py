"""
Django admin configuration for volunteers app.
Enables staff to manage volunteer opportunities, schedules, and track registrations.
"""

from django.contrib import admin
from django.utils.html import format_html
from .models import (
    VolunteerOpportunity,
    VolunteerOpportunityOccurrence,
    VolunteerRegistration,
    VolunteerOpportunityRequirement,
    RecurrenceRule,
    Requirement
)


@admin.register(Requirement)
class RequirementAdmin(admin.ModelAdmin):
    """Admin interface for managing requirements (shared across volunteers, events, pantry)."""

    list_display = ['requirement', 'created_at', 'updated_at']
    search_fields = ['requirement']
    readonly_fields = ['id', 'created_by', 'updated_by', 'created_at', 'updated_at']
    ordering = ['requirement']

    fieldsets = (
        ('Requirement Details', {
            'fields': ('requirement',)
        }),
        ('System Information', {
            'fields': ('id', 'created_by', 'updated_by', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(VolunteerOpportunity)
class VolunteerOpportunityAdmin(admin.ModelAdmin):
    """Admin interface for managing volunteer opportunities."""

    list_display = [
        'title',
        'category',
        'minimum_age',
        'is_transportation_required',
        'is_active',
        'created_at'
    ]
    list_filter = ['category', 'is_active', 'is_transportation_required', 'created_at']
    search_fields = ['title', 'description']
    readonly_fields = [
        'id',
        'created_by',
        'updated_by',
        'created_at',
        'updated_at'
    ]
    ordering = ['-created_at']

    fieldsets = (
        ('Opportunity Details', {
            'fields': ('title', 'description', 'category', 'featured_image_id')
        }),
        ('Location & Requirements', {
            'fields': ('location_id', 'minimum_age', 'is_transportation_required')
        }),
        ('Contact & Status', {
            'fields': ('contact_person', 'is_active')
        }),
        ('System Information', {
            'fields': ('id', 'created_by', 'updated_by', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

    actions = ['activate_opportunities', 'deactivate_opportunities']

    def activate_opportunities(self, request, queryset):
        """Bulk action to activate opportunities."""
        updated = queryset.update(is_active=True, updated_by=request.user.id)
        self.message_user(request, f'{updated} opportunity(ies) activated.')
    activate_opportunities.short_description = 'Activate selected opportunities'

    def deactivate_opportunities(self, request, queryset):
        """Bulk action to deactivate opportunities."""
        updated = queryset.update(is_active=False, updated_by=request.user.id)
        self.message_user(request, f'{updated} opportunity(ies) deactivated.')
    deactivate_opportunities.short_description = 'Deactivate selected opportunities'


@admin.register(RecurrenceRule)
class RecurrenceRuleAdmin(admin.ModelAdmin):
    """Admin interface for managing recurrence rules (RRULE specification)."""

    list_display = ['entity_type', 'entity_id_short', 'rrule_display', 'dtstart', 'dtend', 'timezone']
    list_filter = ['entity_type', 'timezone', 'dtstart']
    search_fields = ['entity_type', 'entity_id', 'rrule']
    readonly_fields = ['id', 'created_by', 'updated_by', 'created_at', 'updated_at']
    date_hierarchy = 'dtstart'

    fieldsets = (
        ('Recurrence Configuration', {
            'fields': ('entity_type', 'entity_id', 'rrule', 'timezone'),
            'description': 'RRULE format: FREQ=WEEKLY;BYDAY=MO,WE,FR (see RFC 5545)'
        }),
        ('Date Range', {
            'fields': ('dtstart', 'dtend', 'exceptions'),
            'description': 'Start date, optional end date, and exception dates (JSON array)'
        }),
        ('System Information', {
            'fields': ('id', 'created_by', 'updated_by', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

    def entity_id_short(self, obj):
        """Display shortened UUID for entity_id."""
        return str(obj.entity_id)[:8] + '...'
    entity_id_short.short_description = 'Entity'

    def rrule_display(self, obj):
        """Display truncated RRULE string."""
        return obj.rrule[:50] + '...' if len(obj.rrule) > 50 else obj.rrule
    rrule_display.short_description = 'Rule'


@admin.register(VolunteerOpportunityOccurrence)
class VolunteerOpportunityOccurrenceAdmin(admin.ModelAdmin):
    """Admin interface for managing specific occurrences of volunteer opportunities."""

    list_display = [
        'get_opportunity_title',
        'occurrence_datetime',
        'max_volunteers',
        'is_cancelled',
        'is_individually_modified'
    ]
    list_filter = ['is_cancelled', 'is_individually_modified', 'occurrence_datetime']
    search_fields = ['opportunity_id', 'override_title']
    readonly_fields = [
        'id',
        'created_by',
        'updated_by',
        'created_at',
        'updated_at'
    ]
    date_hierarchy = 'occurrence_datetime'
    ordering = ['occurrence_datetime']

    fieldsets = (
        ('Occurrence Details', {
            'fields': (
                'opportunity_id',
                'occurrence_datetime',
                'end_datetime',
                'timezone',
                'max_volunteers'
            )
        }),
        ('Recurrence', {
            'fields': ('recurrence_rule_id',),
            'classes': ('collapse',)
        }),
        ('Status', {
            'fields': ('is_cancelled', 'cancellation_reason')
        }),
        ('Overrides (Optional)', {
            'fields': (
                'is_individually_modified',
                'override_title',
                'override_description',
                'override_location_id',
                'override_minimum_age',
                'override_transportation_required',
                'override_featured_image_id'
            ),
            'classes': ('collapse',),
            'description': 'Override specific fields for this occurrence only'
        }),
        ('System Information', {
            'fields': ('id', 'created_by', 'updated_by', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

    actions = ['cancel_occurrences', 'uncancel_occurrences']

    def get_opportunity_title(self, obj):
        """Display opportunity title (requires custom query)."""
        return f"Occurrence {str(obj.opportunity_id)[:8]}..."
    get_opportunity_title.short_description = 'Opportunity'

    def cancel_occurrences(self, request, queryset):
        """Bulk action to cancel occurrences."""
        updated = queryset.update(
            is_cancelled=True,
            cancellation_reason='Cancelled by admin',
            updated_by=request.user.id
        )
        self.message_user(request, f'{updated} occurrence(s) cancelled.')
    cancel_occurrences.short_description = 'Cancel selected occurrences'

    def uncancel_occurrences(self, request, queryset):
        """Bulk action to uncancel occurrences."""
        updated = queryset.update(
            is_cancelled=False,
            cancellation_reason=None,
            updated_by=request.user.id
        )
        self.message_user(request, f'{updated} occurrence(s) uncancelled.')
    uncancel_occurrences.short_description = 'Uncancel selected occurrences'


@admin.register(VolunteerRegistration)
class VolunteerRegistrationAdmin(admin.ModelAdmin):
    """Admin interface for managing volunteer registrations."""

    list_display = [
        'get_volunteer_display',
        'get_occurrence_display',
        'status',
        'hours_served',
        'registered_date'
    ]
    list_filter = ['status', 'registered_date']
    search_fields = [
        'registered_for_user_id',
        'registered_for_household_member_id',
        'occurrence_id'
    ]
    readonly_fields = [
        'id',
        'household_id',
        'registered_by_user_id',
        'registered_for_user_id',
        'registered_for_household_member_id',
        'registered_date',
        'created_by',
        'updated_by',
        'created_at',
        'updated_at'
    ]
    ordering = ['-registered_date']

    fieldsets = (
        ('Registration Details', {
            'fields': (
                'occurrence_id',
                'household_id',
                'registered_by_user_id',
                'registered_for_user_id',
                'registered_for_household_member_id'
            )
        }),
        ('Status & Hours', {
            'fields': ('status', 'hours_served', 'check_in_time', 'check_out_time')
        }),
        ('System Information', {
            'fields': (
                'id',
                'registered_date',
                'created_by',
                'updated_by',
                'created_at',
                'updated_at'
            ),
            'classes': ('collapse',)
        }),
    )

    actions = ['mark_attended', 'mark_no_show', 'mark_cancelled']

    def get_volunteer_display(self, obj):
        """Display volunteer identifier."""
        if obj.registered_for_user_id:
            return str(obj.registered_for_user_id)[:8] + '... (User)'
        elif obj.registered_for_household_member_id:
            return str(obj.registered_for_household_member_id)[:8] + '... (Member)'
        return '-'
    get_volunteer_display.short_description = 'Volunteer'

    def get_occurrence_display(self, obj):
        """Display occurrence identifier."""
        return str(obj.occurrence_id)[:8] + '...'
    get_occurrence_display.short_description = 'Occurrence'

    def mark_attended(self, request, queryset):
        """Bulk action to mark registrations as attended."""
        from django.utils import timezone
        updated = queryset.update(
            status='attended',
            check_out_time=timezone.now(),
            updated_by=request.user.id
        )
        self.message_user(request, f'{updated} registration(s) marked as attended.')
    mark_attended.short_description = 'Mark as attended'

    def mark_no_show(self, request, queryset):
        """Bulk action to mark registrations as no-show."""
        updated = queryset.update(status='no_show', updated_by=request.user.id)
        self.message_user(request, f'{updated} registration(s) marked as no-show.')
    mark_no_show.short_description = 'Mark as no-show'

    def mark_cancelled(self, request, queryset):
        """Bulk action to mark registrations as cancelled."""
        updated = queryset.update(status='cancelled', updated_by=request.user.id)
        self.message_user(request, f'{updated} registration(s) marked as cancelled.')
    mark_cancelled.short_description = 'Mark as cancelled'


@admin.register(VolunteerOpportunityRequirement)
class VolunteerOpportunityRequirementAdmin(admin.ModelAdmin):
    """Admin interface for managing volunteer opportunity requirements."""

    list_display = ['get_opportunity_display', 'get_requirement_display', 'created_at']
    search_fields = ['opportunity_id', 'requirement_id']
    readonly_fields = ['id', 'created_by', 'updated_by', 'created_at', 'updated_at']
    ordering = ['-created_at']

    fieldsets = (
        ('Requirement Assignment', {
            'fields': ('opportunity_id', 'requirement_id')
        }),
        ('System Information', {
            'fields': ('id', 'created_by', 'updated_by', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

    def get_opportunity_display(self, obj):
        """Display opportunity identifier."""
        return str(obj.opportunity_id)[:8] + '...'
    get_opportunity_display.short_description = 'Opportunity'

    def get_requirement_display(self, obj):
        """Display requirement identifier."""
        return str(obj.requirement_id)[:8] + '...'
    get_requirement_display.short_description = 'Requirement'
