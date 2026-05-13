from django.db import models
from django.contrib.auth import get_user_model
import uuid

User = get_user_model()


class Event(models.Model):
    """Model for events table - matches database schema exactly"""

    # Event Category Choices (matching event_category enum)
    CATEGORY_COMMUNITY = 'community'
    CATEGORY_HOLIDAY = 'holiday'
    CATEGORY_EDUCATIONAL = 'educational'
    CATEGORY_SPORTS = 'sports'
    CATEGORY_VOLUNTEER = 'volunteer'

    CATEGORY_CHOICES = [
        (CATEGORY_COMMUNITY, 'Community'),
        (CATEGORY_HOLIDAY, 'Holiday'),
        (CATEGORY_EDUCATIONAL, 'Educational'),
        (CATEGORY_SPORTS, 'Sports'),
        (CATEGORY_VOLUNTEER, 'Volunteer'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=255)
    description = models.TextField(null=True, blank=True)
    featured_image_id = models.UUIDField(db_column='featured_image_id', null=True, blank=True)
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES)
    event_date = models.DateField()
    start_time = models.TimeField()
    end_time = models.TimeField()
    location_id = models.UUIDField(db_column='location_id', null=True, blank=True)
    max_attendees = models.IntegerField()
    contact_person = models.UUIDField(db_column='contact_person', null=True, blank=True)
    is_active = models.BooleanField(default=True)
    created_by = models.UUIDField(db_column='created_by', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'events'
        managed = False
        ordering = ['event_date', 'start_time']

    def __str__(self):
        return f"{self.title} - {self.event_date}"

    @property
    def current_attendees(self):
        """Calculate current attendees from registrations"""
        from django.db.models import Sum
        total = EventRegistration.objects.filter(
            event_id=self.id,
            status__in=['registered', 'attended']
        ).aggregate(total=Sum('number_of_attendees'))['total']
        return total or 0

    @property
    def spots_remaining(self):
        """Calculate remaining spots"""
        return self.max_attendees - self.current_attendees


class EventRegistration(models.Model):
    """Model for event_registrations table - matches database schema exactly"""

    # Registration Status Choices (matching registration_status enum)
    STATUS_REGISTERED = 'registered'
    STATUS_ATTENDED = 'attended'
    STATUS_CANCELLED = 'cancelled'
    STATUS_NO_SHOW = 'no_show'

    STATUS_CHOICES = [
        (STATUS_REGISTERED, 'Registered'),
        (STATUS_ATTENDED, 'Attended'),
        (STATUS_CANCELLED, 'Cancelled'),
        (STATUS_NO_SHOW, 'No Show'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    event_id = models.UUIDField(db_column='event_id')
    household_id = models.UUIDField(db_column='household_id', null=True, blank=True)
    registered_by_user_id = models.UUIDField(db_column='registered_by_user_id')
    registered_for_user_id = models.UUIDField(db_column='registered_for_user_id', null=True, blank=True)
    registered_for_household_member_id = models.UUIDField(db_column='registered_for_household_member_id', null=True, blank=True)
    registered_date = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=50, choices=STATUS_CHOICES, default=STATUS_REGISTERED)
    number_of_attendees = models.IntegerField(default=1)
    check_in_time = models.DateTimeField(null=True, blank=True)
    check_out_time = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'event_registrations'
        managed = False
        ordering = ['-registered_date']

    def __str__(self):
        return f"Registration {self.id} for Event {self.event_id}"


class Requirement(models.Model):
    """Model for requirements table - matches database schema exactly"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    requirement = models.CharField(max_length=255, unique=True)
    created_by = models.UUIDField(db_column='created_by', null=True, blank=True)
    updated_by = models.UUIDField(db_column='updated_by', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'requirements'
        managed = False
        ordering = ['requirement']

    def __str__(self):
        return self.requirement


class EventRequirement(models.Model):
    """Model for event_requirements table - matches database schema exactly"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    event_id = models.UUIDField(db_column='event_id')
    requirement_id = models.UUIDField(db_column='requirement_id')
    created_by = models.UUIDField(db_column='created_by', null=True, blank=True)
    updated_by = models.UUIDField(db_column='updated_by', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'event_requirements'
        managed = False
        ordering = ['event_id']

    def __str__(self):
        return f"Event {self.event_id} - Requirement {self.requirement_id}"
