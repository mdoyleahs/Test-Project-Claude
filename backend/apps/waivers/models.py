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

class WaiverSettings(models.Model):
    """Global waiver settings - matches Azure database structure"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    waiver_expiration_days = models.IntegerField(default=365, null=True, blank=True)
    send_expiration_reminder = models.BooleanField(default=True, null=True, blank=True)
    reminder_days_before_expiration = models.IntegerField(default=30, null=True, blank=True)
    updated_by = models.ForeignKey('authentication.User', on_delete=models.SET_NULL, null=True, blank=True, related_name='+', db_column='updated_by')
    updated_at = models.DateTimeField(auto_now=True, null=True, blank=True)

    class Meta:
        db_table = 'waiver_settings'
        managed = False
        verbose_name = 'Waiver Settings'
        verbose_name_plural = 'Waiver Settings'


class WaiverTemplates(models.Model):
    """Waiver templates with version control - matches Azure database structure
    waiver_type: 'adult' or 'minor'
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    waiver_type = models.CharField(max_length=50, choices=WaiverType.choices)  # adult, minor
    title = models.CharField(max_length=255)
    content = models.TextField()
    document = models.ForeignKey('media.Document', on_delete=models.SET_NULL, null=True, blank=True, related_name='waiver_templates', db_column='document_id')
    version = models.IntegerField(default=1, null=True, blank=True)
    is_active = models.BooleanField(default=False, null=True, blank=True)
    effective_date = models.DateField()
    created_by = models.ForeignKey('authentication.User', on_delete=models.SET_NULL, null=True, blank=True, related_name='created_waiver_templates', db_column='created_by')
    updated_by = models.ForeignKey('authentication.User', on_delete=models.SET_NULL, null=True, blank=True, related_name='updated_waiver_templates', db_column='updated_by')
    created_at = models.DateTimeField(auto_now_add=True, null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True, null=True, blank=True)

    class Meta:
        db_table = 'waiver_templates'
        managed = False
        verbose_name = 'Waiver Template'
        verbose_name_plural = 'Waiver Templates'


class WaiverSubmissions(models.Model):
    """Waiver signature submissions - matches Azure database structure"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    template = models.ForeignKey(WaiverTemplates, on_delete=models.CASCADE, related_name='submissions', db_column='template_id')
    user = models.ForeignKey('authentication.User', on_delete=models.CASCADE, related_name='waiver_submissions', db_column='user_id')
    household_member = models.ForeignKey('households.HouseholdMember', on_delete=models.CASCADE, null=True, blank=True, related_name='waiver_submissions', db_column='household_member_id')
    signed_pdf_url = models.CharField(max_length=500)
    signature_image_url = models.CharField(max_length=500, null=True, blank=True)
    signature_data = models.TextField(null=True, blank=True)  # Secure signature data
    signed_at = models.DateTimeField(auto_now_add=True, null=True, blank=True)
    expires_at = models.DateTimeField()
    is_expired = models.BooleanField(default=False, null=True, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)  # Legal compliance
    user_agent = models.TextField(null=True, blank=True)  # Legal compliance
    created_at = models.DateTimeField(auto_now_add=True, null=True, blank=True)

    class Meta:
        db_table = 'waiver_submissions'
        managed = False
        verbose_name = 'Waiver Submission'
        verbose_name_plural = 'Waiver Submissions'


class WaiverTemplateField(models.Model):
    """Fillable PDF form fields for waiver templates - matches Azure database structure"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    template = models.ForeignKey(WaiverTemplates, on_delete=models.CASCADE, related_name='fields', db_column='template_id')
    field_name = models.CharField(max_length=255)  # Internal identifier for the field
    field_label = models.CharField(max_length=255)  # Display label shown to user
    field_type = models.CharField(max_length=50)  # text, signature, date, checkbox, etc.
    page_number = models.IntegerField(default=1)  # PDF page where field appears
    x_position = models.DecimalField(max_digits=10, decimal_places=2)  # X coordinate on page
    y_position = models.DecimalField(max_digits=10, decimal_places=2)  # Y coordinate on page
    width = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)  # Field width
    height = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)  # Field height
    required = models.BooleanField(default=False)  # Whether field is required
    autofill_key = models.CharField(max_length=100, null=True, blank=True)  # Key for auto-filling from user data (e.g., 'first_name', 'email')
    assigned_to = models.CharField(max_length=20, null=True, blank=True)  # Who fills this field: 'user', 'minor', 'parent'
    created_by = models.ForeignKey('authentication.User', on_delete=models.SET_NULL, null=True, blank=True, related_name='created_waiver_template_fields', db_column='created_by')
    updated_by = models.ForeignKey('authentication.User', on_delete=models.SET_NULL, null=True, blank=True, related_name='updated_waiver_template_fields', db_column='updated_by')
    created_at = models.DateTimeField(auto_now_add=True, null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True, null=True, blank=True)

    class Meta:
        db_table = 'waiver_template_fields'
        managed = False
        verbose_name = 'Waiver Template Field'
        verbose_name_plural = 'Waiver Template Fields'


