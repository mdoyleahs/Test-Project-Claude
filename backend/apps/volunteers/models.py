from django.db import models
from django.contrib.auth import get_user_model
from django.contrib.postgres.fields import ArrayField
import uuid

User = get_user_model()

# Enum choices matching database enums
VOLUNTEER_CATEGORY_CHOICES = [
    ('street_outreach', 'Street Outreach'),
    ('pantry', 'Pantry'),
    ('community_outreach', 'Community Outreach'),
    ('mobile_food_distribution', 'Mobile Food Distribution'),
    ('kidz', 'Kidz'),
    ('adopt_a_block', 'Adopt a Block'),
]

VOLUNTEER_STATUS_CHOICES = [
    ('registered', 'Registered'),
    ('attended', 'Attended'),
    ('no_show', 'No Show'),
    ('cancelled', 'Cancelled'),
]

class VolunteerOpportunity(models.Model):
    """Model for volunteer_opportunities table - Maps exactly to database schema"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=255)
    description = models.TextField(null=True, blank=True)
    featured_image_id = models.UUIDField(db_column='featured_image_id', null=True, blank=True)
    category = models.CharField(max_length=255, choices=VOLUNTEER_CATEGORY_CHOICES)
    location_id = models.UUIDField(db_column='location_id', null=True, blank=True)
    minimum_age = models.IntegerField(null=True, blank=True, default=0)
    is_transportation_required = models.BooleanField(default=False)
    contact_person = models.UUIDField(db_column='contact_person', null=True, blank=True)
    is_active = models.BooleanField(default=True)
    created_by = models.UUIDField(db_column='created_by', null=True, blank=True)
    updated_by = models.UUIDField(db_column='updated_by', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'volunteer_opportunities'
        managed = False

class VolunteerOpportunityOccurrence(models.Model):
    """Model for volunteer_opportunity_occurrences table - Maps exactly to database schema"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    opportunity_id = models.UUIDField(db_column='opportunity_id')
    recurrence_rule_id = models.UUIDField(db_column='recurrence_rule_id', null=True, blank=True)
    occurrence_datetime = models.DateTimeField()
    end_datetime = models.DateTimeField()
    timezone = models.CharField(max_length=50, null=True, blank=True, default='America/Chicago')
    max_volunteers = models.IntegerField()
    is_cancelled = models.BooleanField(default=False)
    cancellation_reason = models.TextField(null=True, blank=True)
    is_individually_modified = models.BooleanField(default=False)
    override_title = models.CharField(max_length=255, null=True, blank=True)
    override_description = models.TextField(null=True, blank=True)
    override_location_id = models.UUIDField(db_column='override_location_id', null=True, blank=True)
    override_minimum_age = models.IntegerField(null=True, blank=True)
    override_transportation_required = models.BooleanField(null=True, blank=True)
    override_featured_image_id = models.UUIDField(db_column='override_featured_image_id', null=True, blank=True)
    created_by = models.UUIDField(db_column='created_by', null=True, blank=True)
    updated_by = models.UUIDField(db_column='updated_by', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'volunteer_opportunity_occurrences'
        managed = False

class Requirement(models.Model):
    """Model for requirements table (shared across volunteers, events, pantry) - Maps exactly to database schema"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    requirement = models.CharField(max_length=255, unique=True)
    created_by = models.UUIDField(db_column='created_by', null=True, blank=True)
    updated_by = models.UUIDField(db_column='updated_by', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'requirements'
        managed = False

class VolunteerOpportunityRequirement(models.Model):
    """Model for volunteer_opportunity_requirements junction table - Maps exactly to database schema"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    opportunity_id = models.UUIDField(db_column='opportunity_id')
    requirement_id = models.UUIDField(db_column='requirement_id')
    created_by = models.UUIDField(db_column='created_by', null=True, blank=True)
    updated_by = models.UUIDField(db_column='updated_by', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'volunteer_opportunity_requirements'
        managed = False

class VolunteerRegistration(models.Model):
    """Model for volunteer_registrations table - Maps exactly to database schema"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    occurrence_id = models.UUIDField(db_column='occurrence_id')
    household_id = models.UUIDField(db_column='household_id', null=True, blank=True)
    registered_by_user_id = models.UUIDField(db_column='registered_by_user_id')
    registered_for_user_id = models.UUIDField(db_column='registered_for_user_id', null=True, blank=True)
    registered_for_household_member_id = models.UUIDField(db_column='registered_for_household_member_id', null=True, blank=True)
    registered_date = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=50, choices=VOLUNTEER_STATUS_CHOICES, default='registered')
    hours_served = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    check_in_time = models.DateTimeField(null=True, blank=True)
    check_out_time = models.DateTimeField(null=True, blank=True)
    created_by = models.UUIDField(db_column='created_by', null=True, blank=True)
    updated_by = models.UUIDField(db_column='updated_by', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'volunteer_registrations'
        managed = False

class RecurrenceRule(models.Model):
    """Model for recurrence_rules table (shared across volunteers, events, pantry) - Maps exactly to database schema"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    entity_type = models.CharField(max_length=50)  # 'volunteer_opportunity', 'event', 'pantry_service'
    entity_id = models.UUIDField(db_column='entity_id')
    rrule = models.TextField()  # RRULE string (e.g., 'FREQ=WEEKLY;BYDAY=MO,WE,FR')
    dtstart = models.DateTimeField()  # Start date for recurrence
    dtend = models.DateTimeField(null=True, blank=True)  # End date for recurrence (optional)
    timezone = models.CharField(max_length=50, null=True, blank=True, default='America/Chicago')
    exceptions = ArrayField(models.DateTimeField(), null=True, blank=True)  # PostgreSQL array of datetime exceptions
    created_by = models.UUIDField(db_column='created_by', null=True, blank=True)
    updated_by = models.UUIDField(db_column='updated_by', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'recurrence_rules'
        managed = False