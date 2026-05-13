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

class Campaigns(models.Model):
    """Donation campaigns"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=255)
    description = models.TextField(null=True, blank=True)
    goal = models.DecimalField(max_digits=12, decimal_places=2)
    featured_image_id = models.UUIDField(null=True, blank=True)
    start_date = models.DateField(db_index=True)
    end_date = models.DateField(db_index=True)
    is_active = models.BooleanField(default=True, db_index=True)
    category = models.CharField(max_length=100, null=True, blank=True)
    created_by_id = models.UUIDField(null=True, blank=True, db_column='created_by')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'campaigns'
        verbose_name = 'Campaign'
        verbose_name_plural = 'Campaigns'


class PaymentMethods(models.Model):
    """Saved payment methods"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user_id = models.UUIDField(db_index=True)
    stripe_payment_method_id = models.CharField(max_length=255, unique=True)
    type = models.CharField(max_length=50, choices=PaymentMethodType.choices)
    last_four = models.CharField(max_length=4, null=True, blank=True)
    brand = models.CharField(max_length=50, null=True, blank=True)
    bank_name = models.CharField(max_length=255, null=True, blank=True)
    expiry_month = models.IntegerField(null=True, blank=True)
    expiry_year = models.IntegerField(null=True, blank=True)
    is_default = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'payment_methods'
        verbose_name = 'Payment Method'
        verbose_name_plural = 'Payment Methods'


class RecurringDonations(models.Model):
    """Recurring donation subscriptions"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user_id = models.UUIDField(db_index=True)
    payment_method = models.ForeignKey(PaymentMethods, on_delete=models.PROTECT, related_name='recurring_donations', db_column='payment_method_id')
    campaign = models.ForeignKey(Campaigns, on_delete=models.SET_NULL, null=True, blank=True, related_name='recurring_donations', db_column='campaign_id')
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    currency = models.CharField(max_length=3, default='USD')
    frequency = models.CharField(max_length=50, choices=DonationFrequency.choices)
    stripe_subscription_id = models.CharField(max_length=255, unique=True)
    stripe_customer_id = models.CharField(max_length=255, db_index=True)
    next_payment_date = models.DateField(null=True, blank=True, db_index=True)
    started_at = models.DateTimeField(auto_now_add=True)
    cancelled_at = models.DateTimeField(null=True, blank=True)
    is_active = models.BooleanField(default=True, db_index=True)
    cancellation_reason = models.TextField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'recurring_donations'
        verbose_name = 'Recurring Donation'
        verbose_name_plural = 'Recurring Donations'


class Donations(models.Model):
    """Individual donation transactions"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user_id = models.UUIDField(null=True, blank=True, db_column='user_id')
    campaign = models.ForeignKey(Campaigns, on_delete=models.SET_NULL, null=True, blank=True, related_name='donations', db_column='campaign_id')
    recurring_donation = models.ForeignKey(RecurringDonations, on_delete=models.SET_NULL, null=True, blank=True, related_name='donations', db_column='recurring_donation_id')
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    currency = models.CharField(max_length=3, default='USD')
    type = models.CharField(max_length=50, choices=DonationType.choices, db_index=True)
    status = models.CharField(max_length=50, choices=DonationStatus.choices, default='pending', db_index=True)
    payment_method = models.ForeignKey(PaymentMethods, on_delete=models.SET_NULL, null=True, blank=True, related_name='donations', db_column='payment_method_id')
    stripe_payment_intent_id = models.CharField(max_length=255, null=True, blank=True, db_index=True)
    stripe_charge_id = models.CharField(max_length=255, null=True, blank=True, db_index=True)
    stripe_invoice_id = models.CharField(max_length=255, null=True, blank=True)
    pledge_date = models.DateField(null=True, blank=True)
    pledge_fulfilled_date = models.DateField(null=True, blank=True)
    notes = models.TextField(null=True, blank=True)
    anonymous = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'donations'
        verbose_name = 'Donation'
        verbose_name_plural = 'Donations'


class DonationReceipts(models.Model):
    """Donation tax receipts"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    donation = models.OneToOneField(Donations, on_delete=models.CASCADE, related_name='receipt', db_column='donation_id')
    receipt_number = models.CharField(max_length=100, unique=True)
    receipt_document_id = models.UUIDField()
    tax_year = models.IntegerField(db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = False
        db_table = 'donation_receipts'
        verbose_name = 'Donation Receipt'
        verbose_name_plural = 'Donation Receipts'


class StripeCustomers(models.Model):
    """Stripe customer mapping"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user_id = models.UUIDField(unique=True)
    stripe_customer_id = models.CharField(max_length=255, unique=True)
    stripe_account_id = models.CharField(max_length=255, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'stripe_customers'
        verbose_name = 'Stripe Customer'
        verbose_name_plural = 'Stripe Customers'


