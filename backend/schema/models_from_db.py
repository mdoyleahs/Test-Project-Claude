# Auto-generated Django models from PostgreSQL Database
# Database: kc_dreamcenter
# Updated to match schema.sql (DBML source of truth)
#
# ==========================================
# MODEL LOCATION REFERENCE
# ==========================================
# This document aggregates models from multiple Django apps for reference.
# When creating migrations, use the model locations below to find the actual model files.
#
# APP LOCATIONS:
# - Address: backend/apps/locations/models.py (also in authentication, contact apps)
# - Location: backend/apps/locations/models.py (also in authentication app)
# - Person: backend/apps/households/models.py (also in contact app)
# - Household: backend/apps/households/models.py
# - HouseholdMember: backend/apps/households/models.py
# - EmergencyContact: backend/apps/households/models.py
# - UserEmergencyContact: backend/apps/households/models.py
# - User: backend/apps/authentication/models.py (Django's User model extension)
# - Profile: backend/apps/authentication/models.py
# - CommunicationPreference: backend/apps/authentication/models.py
# - Role: backend/apps/rbac/models.py (also in authentication app)
# - Permission: backend/apps/rbac/models.py (also in authentication app)
# - RolePermission: backend/apps/rbac/models.py (also in authentication app)
# - UserRole: backend/apps/authentication/models.py
# - ContactInquiry: backend/apps/contact/models.py
# - CommunicationSettings: backend/apps/contact/models.py
# - ImageLibrary: backend/apps/media/models.py
# - Document: backend/apps/media/models.py
# - Event: backend/apps/events/models.py
# - EventRegistration: backend/apps/events/models.py
# - Requirement: backend/apps/events/models.py (also in volunteers app)
# - EventRequirement: backend/apps/events/models.py
# - PantryService: backend/apps/pantry/models.py
# - PantrySchedule: backend/apps/pantry/models.py
# - PantryAppointment: backend/apps/pantry/models.py
# - PantryServiceRequirement: backend/apps/pantry/models.py
# - VolunteerOpportunity: backend/apps/volunteers/models.py
# - VolunteerOpportunityOccurrence: backend/apps/volunteers/models.py
# - VolunteerRegistration: backend/apps/volunteers/models.py
# - VolunteerOpportunityRequirement: backend/apps/volunteers/models.py
# - RecurrenceRule: backend/apps/volunteers/models.py
# - Campaign: backend/apps/donations/models.py
# - PaymentMethod: backend/apps/donations/models.py
# - RecurringDonation: backend/apps/donations/models.py
# - Donation: backend/apps/donations/models.py
# - DonationReceipt: backend/apps/donations/models.py
# - StripeCustomer: backend/apps/donations/models.py
# - Partner: backend/apps/partners/models.py
# - WaiverSettings: backend/apps/waivers/models.py
# - WaiverTemplate: backend/apps/waivers/models.py
# - WaiverTemplateField: backend/apps/waivers/models.py
# - WaiverSubmission: backend/apps/waivers/models.py
# - OrganizationSettings: backend/apps/system/models.py
# - Integration: backend/apps/system/models.py
# - AuditLog: backend/apps/system/models.py

from django.db import models
from django.contrib.postgres.fields import ArrayField


# ==========================================
# ENUM CHOICES
# ==========================================
# Enums are typically defined in their respective app models.py files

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
    PERSONS_ADDRESS = 'persons_address', 'Persons Address'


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
# MODELS
# ==========================================

# Location: backend/apps/locations/models.py (also duplicated in authentication, contact apps)
class Address(models.Model):
    id = models.UUIDField(primary_key=True)
    address_type = models.CharField(max_length=50, choices=AddressType.choices, null=True, blank=True)
    street = models.CharField(max_length=255)
    line_2 = models.CharField(max_length=255, null=True, blank=True)
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=50)
    zip = models.CharField(max_length=20)
    country = models.CharField(max_length=100, default='USA')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'addresses'


# Location: backend/apps/households/models.py (also duplicated in contact app)
class Person(models.Model):
    id = models.UUIDField(primary_key=True)
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    email = models.EmailField(max_length=255, null=True, blank=True)
    phone = models.CharField(max_length=20, null=True, blank=True)
    date_of_birth = models.DateField(null=True, blank=True)
    gender = models.CharField(max_length=20, choices=Gender.choices, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'persons'


# Location: backend/apps/locations/models.py (also duplicated in authentication app)
class Location(models.Model):
    id = models.UUIDField(primary_key=True)
    name = models.CharField(max_length=255)
    address = models.ForeignKey(Address, on_delete=models.SET_NULL, null=True, blank=True, db_column='address_id')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'locations'


# Location: backend/apps/households/models.py
class Household(models.Model):
    id = models.UUIDField(primary_key=True)
    name = models.CharField(max_length=255, null=True, blank=True)
    primary_contact_user_id = models.UUIDField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'households'


# Location: backend/apps/authentication/models.py (Django AbstractUser extension)
class User(models.Model):
    id = models.UUIDField(primary_key=True)
    email = models.EmailField(max_length=255, unique=True)
    password = models.CharField(max_length=255, null=True, blank=True)
    email_verified = models.BooleanField(default=False)
    household = models.ForeignKey(Household, on_delete=models.SET_NULL, null=True, blank=True, db_column='household_id')
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    is_superuser = models.BooleanField(default=False)
    is_deleted = models.BooleanField(default=False, db_index=True)
    deleted_at = models.DateTimeField(null=True, blank=True)
    deletion_reason = models.TextField(null=True, blank=True)
    last_login = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'users'


# Location: backend/apps/authentication/models.py
class Profile(models.Model):
    id = models.UUIDField(primary_key=True)
    user = models.OneToOneField(User, on_delete=models.CASCADE, db_column='user_id')
    person = models.ForeignKey(Person, on_delete=models.CASCADE, db_column='person_id')
    address = models.ForeignKey(Address, on_delete=models.SET_NULL, null=True, blank=True, db_column='address_id')
    preferred_language = models.CharField(max_length=10, choices=UserLanguage.choices, default='english')
    volunteer_availability = models.CharField(max_length=20, choices=VolunteerAvailability.choices, null=True, blank=True)
    has_volunteered_before = models.BooleanField(default=False)
    profile_complete = models.BooleanField(default=False)
    days_available = models.JSONField(default=list)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'profiles'


# Location: backend/apps/authentication/models.py
class CommunicationPreference(models.Model):
    id = models.UUIDField(primary_key=True)
    user = models.OneToOneField(User, on_delete=models.CASCADE, db_column='user_id')
    email_enabled = models.BooleanField(default=True)
    sms_enabled = models.BooleanField(default=False)
    phone_enabled = models.BooleanField(default=False)
    newsletter_enabled = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'communication_preferences'


# Location: backend/apps/households/models.py
class HouseholdMember(models.Model):
    id = models.UUIDField(primary_key=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE, db_column='user_id')
    person = models.ForeignKey(Person, on_delete=models.CASCADE, db_column='person_id')
    relationship = models.CharField(max_length=20, choices=HouseholdRelationship.choices)
    household = models.ForeignKey(Household, on_delete=models.CASCADE, db_column='household_id')
    is_minor = models.BooleanField(default=False)
    waiver_completed = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'household_members'


# Location: backend/apps/households/models.py
class EmergencyContact(models.Model):
    id = models.UUIDField(primary_key=True)
    person = models.ForeignKey(Person, on_delete=models.CASCADE, db_column='person_id')
    relationship = models.CharField(max_length=50, choices=EmergencyContactRelationship.choices)
    other_relationship_description = models.CharField(max_length=255, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'emergency_contacts'


# Location: backend/apps/households/models.py
class UserEmergencyContact(models.Model):
    id = models.UUIDField(primary_key=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE, db_column='user_id')
    emergency_contact = models.ForeignKey(EmergencyContact, on_delete=models.CASCADE, db_column='emergency_contact_id')
    priority = models.IntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'user_emergency_contacts'
        unique_together = [['user', 'emergency_contact']]


# Location: backend/apps/contact/models.py
class ContactInquiry(models.Model):
    id = models.UUIDField(primary_key=True)
    person = models.ForeignKey(Person, on_delete=models.CASCADE, db_column='person_id')
    address = models.ForeignKey(Address, on_delete=models.CASCADE, db_column='address_id')
    preferred_contact_method = models.CharField(max_length=10, choices=ContactMethod.choices)
    best_time_to_contact = models.CharField(max_length=20, choices=BestContactTime.choices)
    message = models.TextField()
    status = models.CharField(max_length=20, choices=InquiryStatus.choices, default='new')
    captcha_verified = models.BooleanField(default=False)
    consent_given = models.BooleanField(default=False)
    notes = models.TextField(null=True, blank=True)
    contacted_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, db_column='contacted_by')
    contacted_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'contact_inquiries'


# Location: backend/apps/rbac/models.py (also duplicated in authentication app)
class Role(models.Model):
    id = models.UUIDField(primary_key=True)
    name = models.CharField(max_length=50, unique=True)
    description = models.TextField(null=True, blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'roles'


# Location: backend/apps/rbac/models.py (also duplicated in authentication app)
class Permission(models.Model):
    id = models.UUIDField(primary_key=True)
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(null=True, blank=True)
    resource = models.CharField(max_length=20, choices=PermissionResource.choices)
    action = models.CharField(max_length=10, choices=PermissionAction.choices)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'permissions'


# Location: backend/apps/rbac/models.py (also duplicated in authentication app)
class RolePermission(models.Model):
    id = models.UUIDField(primary_key=True)
    role = models.ForeignKey(Role, on_delete=models.CASCADE, db_column='role_id')
    permission = models.ForeignKey(Permission, on_delete=models.CASCADE, db_column='permission_id')
    granted_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, db_column='granted_by')
    granted_at = models.DateTimeField(auto_now_add=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = False
        db_table = 'role_permissions'
        unique_together = [['role', 'permission']]


# Location: backend/apps/authentication/models.py
class UserRole(models.Model):
    id = models.UUIDField(primary_key=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE, db_column='user_id')
    role = models.ForeignKey(Role, on_delete=models.CASCADE, db_column='role_id')
    assigned_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='assigned_roles', db_column='assigned_by')
    assigned_at = models.DateTimeField(auto_now_add=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'user_roles'
        unique_together = [['user', 'role', 'is_active']]


# Location: backend/apps/media/models.py
class ImageLibrary(models.Model):
    id = models.UUIDField(primary_key=True)
    title = models.CharField(max_length=255)
    file_name = models.CharField(max_length=255)
    file_size = models.IntegerField(null=True, blank=True)
    mime_type = models.CharField(max_length=100)
    blob_url = models.CharField(max_length=500)
    container_name = models.CharField(max_length=100)
    alt_text = models.CharField(max_length=255, null=True, blank=True)
    category = models.CharField(max_length=50, choices=ImageCategory.choices, null=True, blank=True)
    is_active = models.BooleanField(default=True)
    uploaded_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, db_column='uploaded_by')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'image_library'


# Location: backend/apps/events/models.py
class Event(models.Model):
    id = models.UUIDField(primary_key=True)
    title = models.CharField(max_length=255)
    description = models.TextField(null=True, blank=True)
    featured_image = models.ForeignKey(ImageLibrary, on_delete=models.SET_NULL, null=True, blank=True, db_column='featured_image_id')
    category = models.CharField(max_length=50, choices=EventCategory.choices)
    event_date = models.DateField()
    start_time = models.TimeField()
    end_time = models.TimeField()
    location = models.ForeignKey(Location, on_delete=models.SET_NULL, null=True, blank=True, db_column='location_id')
    max_attendees = models.IntegerField()
    contact_person = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='events_contact', db_column='contact_person')
    is_active = models.BooleanField(default=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='events_created', db_column='created_by')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'events'


# Location: backend/apps/events/models.py
class EventRegistration(models.Model):
    id = models.UUIDField(primary_key=True)
    event = models.ForeignKey(Event, on_delete=models.CASCADE, db_column='event_id')
    household = models.ForeignKey(Household, on_delete=models.SET_NULL, null=True, blank=True, db_column='household_id')
    registered_by_user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='event_registrations_made', db_column='registered_by_user_id')
    registered_for_user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='event_registrations_for', db_column='registered_for_user_id')
    registered_for_household_member = models.ForeignKey(HouseholdMember, on_delete=models.SET_NULL, null=True, blank=True, db_column='registered_for_household_member_id')
    registered_date = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, choices=RegistrationStatus.choices, default='registered')
    number_of_attendees = models.IntegerField(default=1)
    check_in_time = models.DateTimeField(null=True, blank=True)
    check_out_time = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'event_registrations'
        unique_together = [
            ['event', 'registered_for_user'],
            ['event', 'registered_for_household_member']
        ]


# Location: backend/apps/pantry/models.py
class PantryService(models.Model):
    id = models.UUIDField(primary_key=True)
    type = models.CharField(max_length=20, choices=PantryType.choices)
    location = models.ForeignKey(Location, on_delete=models.SET_NULL, null=True, blank=True, db_column='location_id')
    max_appointments_per_slot = models.IntegerField()
    visit_limit_days = models.IntegerField()
    appointment_duration_minutes = models.IntegerField()
    is_active = models.BooleanField(default=True)
    contact_person = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, db_column='contact_person')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'pantry_services'


# Location: backend/apps/pantry/models.py
class PantrySchedule(models.Model):
    id = models.UUIDField(primary_key=True)
    service = models.ForeignKey(PantryService, on_delete=models.CASCADE, db_column='service_id')
    day_of_week = models.CharField(max_length=20, choices=DayOfWeek.choices)
    start_time = models.TimeField()
    end_time = models.TimeField()
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'pantry_schedules'
        unique_together = [['service', 'day_of_week']]


# Location: backend/apps/pantry/models.py
class PantryAppointment(models.Model):
    id = models.UUIDField(primary_key=True)
    service = models.ForeignKey(PantryService, on_delete=models.SET_NULL, null=True, blank=True, db_column='service_id')
    schedule = models.ForeignKey(PantrySchedule, on_delete=models.SET_NULL, null=True, blank=True, db_column='schedule_id')
    user = models.ForeignKey(User, on_delete=models.CASCADE, db_column='user_id')
    appointment_date = models.DateField()
    appointment_time = models.TimeField()
    status = models.CharField(max_length=20, choices=AppointmentStatus.choices, default='scheduled')
    household_size = models.IntegerField()
    check_in_time = models.DateTimeField(null=True, blank=True)
    check_out_time = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'pantry_appointments'
        unique_together = [['service', 'appointment_date', 'appointment_time', 'user']]


# Location: backend/apps/volunteers/models.py
class VolunteerOpportunity(models.Model):
    id = models.UUIDField(primary_key=True)
    title = models.CharField(max_length=255)
    description = models.TextField(null=True, blank=True)
    featured_image = models.ForeignKey(ImageLibrary, on_delete=models.SET_NULL, null=True, blank=True, db_column='featured_image_id')
    category = models.CharField(max_length=50, choices=VolunteerCategory.choices)
    location = models.ForeignKey(Location, on_delete=models.SET_NULL, null=True, blank=True, db_column='location_id')
    minimum_age = models.IntegerField(default=0)
    is_transportation_required = models.BooleanField(default=False)
    contact_person = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='volunteer_opportunities_contact', db_column='contact_person')
    is_active = models.BooleanField(default=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='volunteer_opportunities_created', db_column='created_by')
    updated_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='volunteer_opportunities_updated', db_column='updated_by')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'volunteer_opportunities'


# Location: backend/apps/events/models.py (also duplicated in volunteers app)
class Requirement(models.Model):
    id = models.UUIDField(primary_key=True)
    requirement = models.CharField(max_length=255, unique=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='requirements_created', db_column='created_by')
    updated_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='requirements_updated', db_column='updated_by')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'requirements'


# Location: backend/apps/volunteers/models.py
class RecurrenceRule(models.Model):
    id = models.UUIDField(primary_key=True)
    entity_type = models.CharField(max_length=50)
    entity_id = models.UUIDField()
    rrule = models.TextField()
    dtstart = models.DateTimeField()
    dtend = models.DateTimeField(null=True, blank=True)
    timezone = models.CharField(max_length=50, default='America/Chicago')
    exceptions = ArrayField(models.DateTimeField(), null=True, blank=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='recurrence_rules_created', db_column='created_by')
    updated_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='recurrence_rules_updated', db_column='updated_by')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'recurrence_rules'


# Location: backend/apps/volunteers/models.py
class VolunteerOpportunityOccurrence(models.Model):
    id = models.UUIDField(primary_key=True)
    opportunity = models.ForeignKey(VolunteerOpportunity, on_delete=models.CASCADE, db_column='opportunity_id')
    recurrence_rule = models.ForeignKey(RecurrenceRule, on_delete=models.SET_NULL, null=True, blank=True, db_column='recurrence_rule_id')
    occurrence_datetime = models.DateTimeField()
    end_datetime = models.DateTimeField()
    timezone = models.CharField(max_length=50, default='America/Chicago')
    max_volunteers = models.IntegerField()
    is_cancelled = models.BooleanField(default=False)
    cancellation_reason = models.TextField(null=True, blank=True)
    is_individually_modified = models.BooleanField(default=False)
    override_title = models.CharField(max_length=255, null=True, blank=True)
    override_description = models.TextField(null=True, blank=True)
    override_location = models.ForeignKey(Location, on_delete=models.SET_NULL, null=True, blank=True, related_name='occurrence_overrides', db_column='override_location_id')
    override_minimum_age = models.IntegerField(null=True, blank=True)
    override_transportation_required = models.BooleanField(null=True, blank=True)
    override_featured_image = models.ForeignKey(ImageLibrary, on_delete=models.SET_NULL, null=True, blank=True, related_name='occurrence_overrides', db_column='override_featured_image_id')
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='occurrences_created', db_column='created_by')
    updated_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='occurrences_updated', db_column='updated_by')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'volunteer_opportunity_occurrences'
        unique_together = [['opportunity', 'occurrence_datetime']]


# Location: backend/apps/volunteers/models.py
class VolunteerRegistration(models.Model):
    id = models.UUIDField(primary_key=True)
    occurrence = models.ForeignKey(VolunteerOpportunityOccurrence, on_delete=models.CASCADE, db_column='occurrence_id')
    household = models.ForeignKey(Household, on_delete=models.SET_NULL, null=True, blank=True, db_column='household_id')
    registered_by_user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='volunteer_registrations_made', db_column='registered_by_user_id')
    registered_for_user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='volunteer_registrations_for', db_column='registered_for_user_id')
    registered_for_household_member = models.ForeignKey(HouseholdMember, on_delete=models.SET_NULL, null=True, blank=True, db_column='registered_for_household_member_id')
    registered_date = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, choices=VolunteerStatus.choices, default='registered')
    hours_served = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    check_in_time = models.DateTimeField(null=True, blank=True)
    check_out_time = models.DateTimeField(null=True, blank=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='volunteer_registrations_created', db_column='created_by')
    updated_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='volunteer_registrations_updated', db_column='updated_by')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'volunteer_registrations'
        unique_together = [
            ['occurrence', 'registered_for_user'],
            ['occurrence', 'registered_for_household_member']
        ]


# Location: backend/apps/volunteers/models.py
class VolunteerOpportunityRequirement(models.Model):
    id = models.UUIDField(primary_key=True)
    opportunity = models.ForeignKey(VolunteerOpportunity, on_delete=models.CASCADE, db_column='opportunity_id')
    requirement = models.ForeignKey(Requirement, on_delete=models.CASCADE, db_column='requirement_id')
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='vol_opp_requirements_created', db_column='created_by')
    updated_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='vol_opp_requirements_updated', db_column='updated_by')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'volunteer_opportunity_requirements'
        unique_together = [['opportunity', 'requirement']]


# Location: backend/apps/events/models.py
class EventRequirement(models.Model):
    id = models.UUIDField(primary_key=True)
    event = models.ForeignKey(Event, on_delete=models.CASCADE, db_column='event_id')
    requirement = models.ForeignKey(Requirement, on_delete=models.CASCADE, db_column='requirement_id')
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='event_requirements_created', db_column='created_by')
    updated_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='event_requirements_updated', db_column='updated_by')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'event_requirements'
        unique_together = [['event', 'requirement']]


# Location: backend/apps/pantry/models.py
class PantryServiceRequirement(models.Model):
    id = models.UUIDField(primary_key=True)
    service = models.ForeignKey(PantryService, on_delete=models.CASCADE, db_column='service_id')
    requirement = models.ForeignKey(Requirement, on_delete=models.CASCADE, db_column='requirement_id')
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='pantry_requirements_created', db_column='created_by')
    updated_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='pantry_requirements_updated', db_column='updated_by')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'pantry_service_requirements'
        unique_together = [['service', 'requirement']]


# Location: backend/apps/donations/models.py
class Campaign(models.Model):
    id = models.UUIDField(primary_key=True)
    title = models.CharField(max_length=255)
    description = models.TextField(null=True, blank=True)
    goal = models.DecimalField(max_digits=12, decimal_places=2)
    featured_image = models.ForeignKey(ImageLibrary, on_delete=models.SET_NULL, null=True, blank=True, db_column='featured_image_id')
    start_date = models.DateField()
    end_date = models.DateField()
    is_active = models.BooleanField(default=True)
    category = models.CharField(max_length=100, null=True, blank=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, db_column='created_by')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'campaigns'


# Location: backend/apps/donations/models.py
class PaymentMethod(models.Model):
    id = models.UUIDField(primary_key=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE, db_column='user_id')
    stripe_payment_method_id = models.CharField(max_length=255, unique=True)
    type = models.CharField(max_length=20, choices=PaymentMethodType.choices)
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


# Location: backend/apps/donations/models.py
class RecurringDonation(models.Model):
    id = models.UUIDField(primary_key=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE, db_column='user_id')
    payment_method = models.ForeignKey(PaymentMethod, on_delete=models.CASCADE, db_column='payment_method_id')
    campaign = models.ForeignKey(Campaign, on_delete=models.SET_NULL, null=True, blank=True, db_column='campaign_id')
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    currency = models.CharField(max_length=3, default='USD')
    frequency = models.CharField(max_length=20, choices=DonationFrequency.choices)
    stripe_subscription_id = models.CharField(max_length=255, unique=True)
    stripe_customer_id = models.CharField(max_length=255)
    next_payment_date = models.DateField(null=True, blank=True)
    started_at = models.DateTimeField()
    cancelled_at = models.DateTimeField(null=True, blank=True)
    is_active = models.BooleanField(default=True)
    cancellation_reason = models.TextField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'recurring_donations'


# Location: backend/apps/donations/models.py
class Donation(models.Model):
    id = models.UUIDField(primary_key=True)
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, db_column='user_id')
    campaign = models.ForeignKey(Campaign, on_delete=models.SET_NULL, null=True, blank=True, db_column='campaign_id')
    recurring_donation = models.ForeignKey(RecurringDonation, on_delete=models.SET_NULL, null=True, blank=True, db_column='recurring_donation_id')
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    currency = models.CharField(max_length=3, default='USD')
    type = models.CharField(max_length=20, choices=DonationType.choices)
    status = models.CharField(max_length=20, choices=DonationStatus.choices, default='pending')
    payment_method = models.ForeignKey(PaymentMethod, on_delete=models.SET_NULL, null=True, blank=True, db_column='payment_method_id')
    stripe_payment_intent_id = models.CharField(max_length=255, null=True, blank=True)
    stripe_charge_id = models.CharField(max_length=255, null=True, blank=True)
    stripe_invoice_id = models.CharField(max_length=255, null=True, blank=True)
    pledge_date = models.DateField(null=True, blank=True)
    pledge_fulfilled_date = models.DateField(null=True, blank=True)
    notes = models.TextField(null=True, blank=True)
    anonymous = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'donations'


# Location: backend/apps/media/models.py
class Document(models.Model):
    id = models.UUIDField(primary_key=True)
    entity_type = models.CharField(max_length=50)
    entity_id = models.UUIDField()
    document_type = models.CharField(max_length=50)
    file_name = models.CharField(max_length=255)
    file_size = models.IntegerField(null=True, blank=True)
    mime_type = models.CharField(max_length=100, null=True, blank=True)
    blob_url = models.CharField(max_length=500)
    container_name = models.CharField(max_length=100)
    uploaded_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, db_column='uploaded_by')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = False
        db_table = 'documents'


# Location: backend/apps/donations/models.py
class DonationReceipt(models.Model):
    id = models.UUIDField(primary_key=True)
    donation = models.OneToOneField(Donation, on_delete=models.CASCADE, db_column='donation_id')
    receipt_number = models.CharField(max_length=100, unique=True)
    receipt_document = models.ForeignKey(Document, on_delete=models.CASCADE, db_column='receipt_document_id')
    tax_year = models.IntegerField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = False
        db_table = 'donation_receipts'


# Location: backend/apps/donations/models.py
class StripeCustomer(models.Model):
    id = models.UUIDField(primary_key=True)
    user = models.OneToOneField(User, on_delete=models.CASCADE, db_column='user_id')
    stripe_customer_id = models.CharField(max_length=255, unique=True)
    stripe_account_id = models.CharField(max_length=255, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'stripe_customers'


# Location: backend/apps/partners/models.py
class Partner(models.Model):
    id = models.UUIDField(primary_key=True)
    name = models.CharField(max_length=255)
    description = models.TextField(null=True, blank=True)
    partner_logo = models.ForeignKey(ImageLibrary, on_delete=models.SET_NULL, null=True, blank=True, db_column='partner_logo_id')
    website = models.CharField(max_length=500, null=True, blank=True)
    partner_type = models.CharField(max_length=50, choices=PartnerType.choices, null=True, blank=True)
    is_active = models.BooleanField(default=True)
    display_on_website = models.BooleanField(default=False)
    display_order = models.IntegerField(null=True, blank=True)
    contact_name = models.ForeignKey(Person, on_delete=models.SET_NULL, null=True, blank=True, db_column='contact_name')
    partnership_start_date = models.DateField(null=True, blank=True)
    partnership_end_date = models.DateField(null=True, blank=True)
    notes = models.TextField(null=True, blank=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='partners_created', db_column='created_by')
    updated_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='partners_updated', db_column='updated_by')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'partners'


# Location: backend/apps/waivers/models.py
class WaiverSettings(models.Model):
    id = models.UUIDField(primary_key=True)
    waiver_expiration_days = models.IntegerField(default=365)
    send_expiration_reminder = models.BooleanField(default=True)
    reminder_days_before_expiration = models.IntegerField(default=30)
    updated_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, db_column='updated_by')
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'waiver_settings'


# Location: backend/apps/waivers/models.py
class WaiverTemplate(models.Model):
    id = models.UUIDField(primary_key=True)
    waiver_type = models.CharField(max_length=20, choices=WaiverType.choices)
    title = models.CharField(max_length=255)
    content = models.TextField()
    version = models.IntegerField(default=1)
    is_active = models.BooleanField(default=False)
    effective_date = models.DateField()
    document = models.ForeignKey(Document, on_delete=models.SET_NULL, null=True, blank=True, db_column='document_id')
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='waiver_templates_created', db_column='created_by')
    updated_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='waiver_templates_updated', db_column='updated_by')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'waiver_templates'
        unique_together = [['waiver_type', 'version']]


# Location: backend/apps/waivers/models.py
class WaiverTemplateField(models.Model):
    id = models.UUIDField(primary_key=True)
    template = models.ForeignKey(WaiverTemplate, on_delete=models.CASCADE, db_column='template_id')
    field_name = models.CharField(max_length=100)
    field_label = models.CharField(max_length=255, null=True, blank=True)
    field_type = models.CharField(max_length=50)
    page_number = models.IntegerField()
    x_position = models.DecimalField(max_digits=8, decimal_places=2)
    y_position = models.DecimalField(max_digits=8, decimal_places=2)
    width = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True)
    height = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True)
    required = models.BooleanField(default=True)
    autofill_key = models.CharField(max_length=100, null=True, blank=True)
    assigned_to = models.CharField(max_length=50, null=True, blank=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='waiver_template_fields_created', db_column='created_by')
    updated_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='waiver_template_fields_updated', db_column='updated_by')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'waiver_template_fields'


# Location: backend/apps/waivers/models.py
class WaiverSubmission(models.Model):
    id = models.UUIDField(primary_key=True)
    template = models.ForeignKey(WaiverTemplate, on_delete=models.CASCADE, db_column='template_id')
    user = models.ForeignKey(User, on_delete=models.CASCADE, db_column='user_id')
    household_member = models.ForeignKey(HouseholdMember, on_delete=models.SET_NULL, null=True, blank=True, db_column='household_member_id')
    signed_pdf_url = models.CharField(max_length=500)
    signature_image_url = models.CharField(max_length=500, null=True, blank=True)
    signature_data = models.TextField(null=True, blank=True)
    signed_at = models.DateTimeField()
    expires_at = models.DateTimeField()
    is_expired = models.BooleanField(default=False)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = False
        db_table = 'waiver_submissions'


# Location: backend/apps/system/models.py
class OrganizationSettings(models.Model):
    id = models.UUIDField(primary_key=True)
    name = models.CharField(max_length=255)
    logo = models.ForeignKey(ImageLibrary, on_delete=models.SET_NULL, null=True, blank=True, db_column='logo_id')
    primary_color = models.CharField(max_length=7, null=True, blank=True)
    secondary_color = models.CharField(max_length=7, null=True, blank=True)
    accent_color = models.CharField(max_length=7, null=True, blank=True)
    font_family = models.CharField(max_length=100, null=True, blank=True)
    heading_font_family = models.CharField(max_length=100, null=True, blank=True)
    timezone = models.CharField(max_length=50, default='America/Chicago')
    date_format = models.CharField(max_length=50, default='MM/DD/YYYY')
    time_format = models.CharField(max_length=50, default='12h')
    currency = models.CharField(max_length=3, default='USD')
    language = models.CharField(max_length=20, default='en')
    address = models.ForeignKey(Address, on_delete=models.SET_NULL, null=True, blank=True, db_column='address_id')
    phone = models.CharField(max_length=20, null=True, blank=True)
    email = models.EmailField(max_length=255, null=True, blank=True)
    website = models.CharField(max_length=500, null=True, blank=True)
    facebook_url = models.CharField(max_length=500, null=True, blank=True)
    twitter_url = models.CharField(max_length=500, null=True, blank=True)
    instagram_url = models.CharField(max_length=500, null=True, blank=True)
    youtube_url = models.CharField(max_length=500, null=True, blank=True)
    linkedin_url = models.CharField(max_length=500, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'organization_settings'


# Location: backend/apps/contact/models.py
class CommunicationSettings(models.Model):
    id = models.UUIDField(primary_key=True)
    email_provider = models.CharField(max_length=50, null=True, blank=True)
    email_from_address = models.EmailField(max_length=255, null=True, blank=True)
    email_from_name = models.CharField(max_length=255, null=True, blank=True)
    email_reply_to = models.EmailField(max_length=255, null=True, blank=True)
    smtp_host = models.CharField(max_length=255, null=True, blank=True)
    smtp_port = models.IntegerField(null=True, blank=True)
    smtp_username = models.CharField(max_length=255, null=True, blank=True)
    smtp_password_encrypted = models.TextField(null=True, blank=True)
    sms_provider = models.CharField(max_length=50, null=True, blank=True)
    sms_from_number = models.CharField(max_length=20, null=True, blank=True)
    sms_api_key_encrypted = models.TextField(null=True, blank=True)
    push_notifications_enabled = models.BooleanField(default=False)
    email_notifications_enabled = models.BooleanField(default=True)
    sms_notifications_enabled = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'communication_settings'


# Location: backend/apps/system/models.py
class Integration(models.Model):
    id = models.UUIDField(primary_key=True)
    type = models.CharField(max_length=50)
    name = models.CharField(max_length=255)
    enabled = models.BooleanField(default=False)
    status = models.CharField(max_length=50, default='disconnected')
    config = models.JSONField(null=True, blank=True)
    last_sync = models.DateTimeField(null=True, blank=True)
    sync_frequency = models.CharField(max_length=50, null=True, blank=True)
    error_message = models.TextField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'integrations'


# Location: backend/apps/system/models.py
class AuditLog(models.Model):
    id = models.UUIDField(primary_key=True)
    table_name = models.CharField(max_length=100)
    record_id = models.UUIDField()
    action = models.CharField(max_length=20)
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, db_column='user_id')
    old_values = models.JSONField(null=True, blank=True)
    new_values = models.JSONField(null=True, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = False
        db_table = 'audit_logs'
