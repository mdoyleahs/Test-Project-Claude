# Auto-generated from schema/models_from_db.py
from django.db import models
from django.contrib.postgres.fields import ArrayField
import uuid


# ==========================================
# ENUM CHOICES
# ==========================================

class UserLanguage(models.TextChoices):
    ENGLISH = 'english', 'English'
    SPANISH = 'spanish', 'Spanish'


class VolunteerAvailability(models.TextChoices):
    DAILY = 'daily', 'Daily'
    WEEKLY = 'weekly', 'Weekly'
    MONTHLY = 'monthly', 'Monthly'
    QUARTERLY = 'quarterly', 'Quarterly'
    NEVER = 'never', 'Never'


class HouseholdRelationship(models.TextChoices):
    SPOUSE = 'spouse', 'Spouse'
    CHILD = 'child', 'Child'


class EmergencyContactRelationship(models.TextChoices):
    SPOUSE = 'spouse', 'Spouse'
    SIBLING = 'sibling', 'Sibling'
    CHILD = 'child', 'Child'
    FRIEND = 'friend', 'Friend'
    AUNT = 'aunt', 'Aunt'
    UNCLE = 'uncle', 'Uncle'
    MOTHER = 'mother', 'Mother'
    FATHER = 'father', 'Father'
    PASTOR = 'pastor', 'Pastor'
    OTHER = 'other', 'Other'


class Gender(models.TextChoices):
    MALE = 'male', 'Male'
    FEMALE = 'female', 'Female'


class EventCategory(models.TextChoices):
    COMMUNITY = 'community', 'Community'
    HOLIDAY = 'holiday', 'Holiday'
    EDUCATIONAL = 'educational', 'Educational'
    SPORTS = 'sports', 'Sports'
    VOLUNTEER = 'volunteer', 'Volunteer'


class RegistrationStatus(models.TextChoices):
    REGISTERED = 'registered', 'Registered'
    ATTENDED = 'attended', 'Attended'
    CANCELLED = 'cancelled', 'Cancelled'
    NO_SHOW = 'no_show', 'No Show'


class PantryType(models.TextChoices):
    FOOD = 'food', 'Food'
    CLOTHING = 'clothing', 'Clothing'


class AppointmentStatus(models.TextChoices):
    SCHEDULED = 'scheduled', 'Scheduled'
    COMPLETED = 'completed', 'Completed'
    CANCELLED = 'cancelled', 'Cancelled'
    NO_SHOW = 'no_show', 'No Show'


class DayOfWeek(models.TextChoices):
    MONDAY = 'monday', 'Monday'
    TUESDAY = 'tuesday', 'Tuesday'
    WEDNESDAY = 'wednesday', 'Wednesday'
    THURSDAY = 'thursday', 'Thursday'
    FRIDAY = 'friday', 'Friday'
    SATURDAY = 'saturday', 'Saturday'
    SUNDAY = 'sunday', 'Sunday'


class VolunteerCategory(models.TextChoices):
    STREET_OUTREACH = 'street_outreach', 'Street Outreach'
    PANTRY = 'pantry', 'Pantry'
    COMMUNITY_OUTREACH = 'community_outreach', 'Community Outreach'
    MOBILE_FOOD_DISTRIBUTION = 'mobile_food_distribution', 'Mobile Food Distribution'
    KIDZ = 'kidz', 'Kidz'
    ADOPT_A_BLOCK = 'adopt_a_block', 'Adopt a Block'


class VolunteerStatus(models.TextChoices):
    REGISTERED = 'registered', 'Registered'
    ATTENDED = 'attended', 'Attended'
    NO_SHOW = 'no_show', 'No Show'
    CANCELLED = 'cancelled', 'Cancelled'


class DonationType(models.TextChoices):
    ONE_TIME = 'one_time', 'One Time'
    RECURRING = 'recurring', 'Recurring'
    PLEDGE = 'pledge', 'Pledge'


class DonationFrequency(models.TextChoices):
    WEEKLY = 'weekly', 'Weekly'
    MONTHLY = 'monthly', 'Monthly'
    QUARTERLY = 'quarterly', 'Quarterly'
    YEARLY = 'yearly', 'Yearly'


class DonationStatus(models.TextChoices):
    PENDING = 'pending', 'Pending'
    COMPLETED = 'completed', 'Completed'
    FAILED = 'failed', 'Failed'
    CANCELLED = 'cancelled', 'Cancelled'
    REFUNDED = 'refunded', 'Refunded'
    PLEDGED = 'pledged', 'Pledged'


class PaymentMethodType(models.TextChoices):
    CARD = 'card', 'Card'
    BANK = 'bank', 'Bank'
    CASH = 'cash', 'Cash'
    CHECK = 'check', 'Check'


class PartnerType(models.TextChoices):
    CORPORATE = 'corporate', 'Corporate'
    NONPROFIT = 'nonprofit', 'Nonprofit'
    GOVERNMENT = 'government', 'Government'
    COMMUNITY = 'community', 'Community'
    FAITH_BASED = 'faith_based', 'Faith Based'
    OTHER = 'other', 'Other'


class WaiverType(models.TextChoices):
    ADULT = 'adult', 'Adult'
    MINOR = 'minor', 'Minor'


class DocumentType(models.TextChoices):
    PDF = 'pdf', 'PDF'
    DOCX = 'docx', 'DOCX'


class AddressType(models.TextChoices):
    MINISTRY_LOCATION = 'ministry_location', 'Ministry Location'
    PERSONS_ADDRESS = 'persons_address', 'Person\'s Address'


class PermissionAction(models.TextChoices):
    CREATE = 'create', 'Create'
    READ = 'read', 'Read'
    UPDATE = 'update', 'Update'
    DELETE = 'delete', 'Delete'
    MANAGE = 'manage', 'Manage'


class PermissionResource(models.TextChoices):
    PROFILES = 'profiles', 'Profiles'
    EVENTS = 'events', 'Events'
    SIGNUPS = 'signups', 'Signups'
    DONATIONS = 'donations', 'Donations'
    USERS = 'users', 'Users'
    ROLES = 'roles', 'Roles'
    PERMISSIONS = 'permissions', 'Permissions'
    REPORTS = 'reports', 'Reports'
    SYSTEM = 'system', 'System'


class ContactMethod(models.TextChoices):
    PHONE = 'phone', 'Phone'
    EMAIL = 'email', 'Email'
    TEXT = 'text', 'Text'


class InquiryStatus(models.TextChoices):
    NEW = 'new', 'New'
    IN_PROGRESS = 'in_progress', 'In Progress'
    RESPONDED = 'responded', 'Responded'
    CLOSED = 'closed', 'Closed'


class BestContactTime(models.TextChoices):
    MORNING = 'morning', 'Morning'
    AFTERNOON = 'afternoon', 'Afternoon'
    EVENING = 'evening', 'Evening'
    ANYTIME = 'anytime', 'Anytime'
    WEEKDAYS_ONLY = 'weekdays_only', 'Weekdays Only'
    WEEKENDS_ONLY = 'weekends_only', 'Weekends Only'


class ImageCategory(models.TextChoices):
    VOLUNTEER_OPPORTUNITY = 'volunteer_opportunity', 'Volunteer Opportunity'
    EVENT = 'event', 'Event'
    CAMPAIGN = 'campaign', 'Campaign'
    PARTNER = 'partner', 'Partner'
    GENERAL = 'general', 'General'


# ==========================================
# CORE MODELS
# ==========================================

class PantryServices(models.Model):
    """Pantry service configuration - matches database schema exactly"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    type = models.CharField(max_length=50, choices=PantryType.choices, db_column='type')
    location_id = models.UUIDField(db_column='location_id', null=True, blank=True)
    max_appointments_per_slot = models.IntegerField()
    visit_limit_days = models.IntegerField()
    appointment_duration_minutes = models.IntegerField()
    is_active = models.BooleanField(default=True)
    contact_person = models.UUIDField(db_column='contact_person', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'pantry_services'
        managed = False
        verbose_name = 'Pantry Service'
        verbose_name_plural = 'Pantry Services'
        indexes = [
            models.Index(fields=['is_active']),
            models.Index(fields=['type']),
        ]


class PantrySchedules(models.Model):
    """Pantry operating schedules - matches database schema exactly"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    service_id = models.UUIDField(db_column='service_id')
    day_of_week = models.CharField(max_length=50, choices=DayOfWeek.choices)
    start_time = models.TimeField()
    end_time = models.TimeField()
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'pantry_schedules'
        managed = False
        verbose_name = 'Pantry Schedule'
        verbose_name_plural = 'Pantry Schedules'
        indexes = [
            models.Index(fields=['service_id']),
            models.Index(fields=['day_of_week']),
        ]


class PantryServiceRequirements(models.Model):
    """Pantry Service-Requirements junction table - matches database schema exactly"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    service_id = models.UUIDField(db_column='service_id')
    requirement_id = models.UUIDField(db_column='requirement_id')
    created_by = models.UUIDField(db_column='created_by', null=True, blank=True)
    updated_by = models.UUIDField(db_column='updated_by', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'pantry_service_requirements'
        managed = False
        verbose_name = 'Pantry Service Requirement'
        verbose_name_plural = 'Pantry Service Requirements'
        indexes = [
            models.Index(fields=['service_id']),
            models.Index(fields=['requirement_id']),
        ]


class PantryAppointments(models.Model):
    """Pantry appointment bookings - matches database schema exactly"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    service_id = models.UUIDField(db_column='service_id', null=True, blank=True)
    schedule_id = models.UUIDField(db_column='schedule_id', null=True, blank=True)
    user_id = models.UUIDField(db_column='user_id')
    appointment_date = models.DateField()
    appointment_time = models.TimeField()
    status = models.CharField(max_length=50, choices=AppointmentStatus.choices, default='scheduled')
    household_size = models.IntegerField()
    check_in_time = models.DateTimeField(null=True, blank=True)
    check_out_time = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'pantry_appointments'
        managed = False
        verbose_name = 'Pantry Appointment'
        verbose_name_plural = 'Pantry Appointments'
        indexes = [
            models.Index(fields=['user_id']),
            models.Index(fields=['service_id']),
            models.Index(fields=['appointment_date']),
            models.Index(fields=['status']),
        ]


