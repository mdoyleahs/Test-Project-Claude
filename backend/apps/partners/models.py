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

class Partners(models.Model):
    """Partner organizations - matches database schema exactly"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255)
    description = models.TextField(null=True, blank=True)
    partner_logo_id = models.UUIDField(db_column='partner_logo_id', null=True, blank=True)
    website = models.CharField(max_length=500, null=True, blank=True)
    partner_type = models.CharField(max_length=50, choices=PartnerType.choices, null=True, blank=True)
    is_active = models.BooleanField(default=True)
    display_on_website = models.BooleanField(default=False)
    display_order = models.IntegerField(null=True, blank=True)
    contact_name_id = models.UUIDField(db_column='contact_name_id', null=True, blank=True)
    partnership_start_date = models.DateField(null=True, blank=True)
    partnership_end_date = models.DateField(null=True, blank=True)
    notes = models.TextField(null=True, blank=True)
    created_by = models.UUIDField(db_column='created_by', null=True, blank=True)
    updated_by = models.UUIDField(db_column='updated_by', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'partners'
        managed = False
        verbose_name = 'Partner'
        verbose_name_plural = 'Partners'
        indexes = [
            models.Index(fields=['is_active', 'display_on_website']),
            models.Index(fields=['partner_logo_id']),
        ]


