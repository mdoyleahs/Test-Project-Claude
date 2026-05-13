"""
Authentication and user management models for NPE-ERP.
Maps to the EXISTING Azure PostgreSQL database schema.
IMPORTANT: These models use managed=False to connect to existing tables.
"""

import uuid
from django.db import models
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager
from django.utils import timezone


# NOTE: Avoiding circular import - Person will be imported lazily where needed
# from apps.households.models import Person


class UserLanguage(models.TextChoices):
    ENGLISH = 'english', 'English'
    SPANISH = 'spanish', 'Spanish'


class VolunteerAvailability(models.TextChoices):
    DAILY = 'daily', 'Daily'
    WEEKLY = 'weekly', 'Weekly'
    MONTHLY = 'monthly', 'Monthly'
    QUARTERLY = 'quarterly', 'Quarterly'
    NEVER = 'never', 'Never'


class DayOfWeek(models.TextChoices):
    """Days of the week - matches database enum day_of_week"""
    MONDAY = 'monday', 'Monday'
    TUESDAY = 'tuesday', 'Tuesday'
    WEDNESDAY = 'wednesday', 'Wednesday'
    THURSDAY = 'thursday', 'Thursday'
    FRIDAY = 'friday', 'Friday'
    SATURDAY = 'saturday', 'Saturday'
    SUNDAY = 'sunday', 'Sunday'


class HouseholdRelationship(models.TextChoices):
    SPOUSE = 'spouse', 'Spouse'
    SIBLING = 'sibling', 'Sibling'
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


# Person model moved to apps.households.models
# Import from there: from apps.households.models import Person


class Address(models.Model):
    """Address entity - maps to existing 'addresses' table"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    address_type = models.CharField(max_length=20, choices=AddressType.choices, null=True, blank=True)
    street = models.CharField(max_length=255)
    line_2 = models.CharField(max_length=255, null=True, blank=True)
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=50)
    zip = models.CharField(max_length=20)
    country = models.CharField(max_length=100, default='USA')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False  # Don't let Django manage this table
        db_table = 'addresses'

    def __str__(self):
        return f"{self.street}, {self.city}, {self.state} {self.zip}"


class Location(models.Model):
    """Location entity - maps to existing 'locations' table"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255)
    address = models.ForeignKey(Address, on_delete=models.SET_NULL, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False  # Don't let Django manage this table
        db_table = 'locations'

    def __str__(self):
        return self.name


class UserManager(BaseUserManager):
    """Custom user manager for our User model"""

    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('The Email field must be set')
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('is_active', True)

        if extra_fields.get('is_staff') is not True:
            raise ValueError('Superuser must have is_staff=True.')
        if extra_fields.get('is_superuser') is not True:
            raise ValueError('Superuser must have is_superuser=True.')

        return self.create_user(email, password, **extra_fields)


class ActiveUserManager(models.Manager):
    def get_queryset(self):
        return super().get_queryset().filter(is_deleted=False)


class User(AbstractBaseUser):
    """Custom user model - maps to existing 'users' table"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(max_length=255, unique=True)
    password = models.CharField(max_length=255, null=True, blank=True)
    email_verified = models.BooleanField(default=False)
    household = models.ForeignKey(
        'households.Household',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='household_users',
        db_column='household_id'
    )
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    is_superuser = models.BooleanField(default=False)
    is_deleted = models.BooleanField(default=False, db_index=True, help_text="Soft delete flag - true when account is deleted but data retained")
    deleted_at = models.DateTimeField(null=True, blank=True, help_text="Timestamp when account was soft deleted")
    deletion_reason = models.TextField(null=True, blank=True, help_text="User-provided or admin reason for account deletion")
    last_login = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = UserManager()
    active = ActiveUserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = []

    class Meta:
        managed = False  # Don't let Django manage this table
        db_table = 'users'

    def __str__(self):
        return self.email

    def has_perm(self, perm, obj=None):
        """Check if user has a specific permission"""
        if self.is_superuser:
            return True

        # Check through role-based permissions
        user_permissions = Permission.objects.filter(
            role_permissions__role__user_roles__user=self,
            role_permissions__role__user_roles__is_active=True
        ).distinct()

        # Parse the permission string (e.g., "events.create_event")
        if '.' in perm:
            app_label, permission_name = perm.split('.', 1)
            return user_permissions.filter(name=permission_name).exists()

        return False

    def has_module_perms(self, app_label):
        """Check if user has permissions for an app"""
        if self.is_superuser:
            return True
        return self.user_roles.filter(is_active=True).exists()

    @property
    def is_anonymous(self):
        return False

    @property
    def is_authenticated(self):
        return True

    @property
    def first_name(self):
        """Get first name from associated Person"""
        if hasattr(self, 'profile') and self.profile.person:
            return self.profile.person.first_name
        return ''

    @property
    def last_name(self):
        """Get last name from associated Person"""
        if hasattr(self, 'profile') and self.profile.person:
            return self.profile.person.last_name
        return ''

    def soft_delete(self, reason=None):
        from django.db import connection
        with connection.cursor() as cursor:
            cursor.execute("SELECT * FROM soft_delete_user(%s, %s)", [str(self.id), reason])
            result = cursor.fetchone()
        self.refresh_from_db()
        return result


class Profile(models.Model):
    """Extended user profile - maps to existing 'profiles' table"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    person = models.ForeignKey('households.Person', on_delete=models.CASCADE)
    address = models.ForeignKey(Address, on_delete=models.SET_NULL, null=True, blank=True)
    preferred_language = models.CharField(
        max_length=10,
        choices=UserLanguage.choices,
        default=UserLanguage.ENGLISH
    )
    volunteer_availability = models.CharField(
        max_length=20,
        choices=VolunteerAvailability.choices,
        null=True,
        blank=True
    )
    days_available = models.JSONField(
        null=True,
        blank=True,
        default=list,
        help_text="Array of days when the user is available for volunteering activities"
    )
    has_volunteered_before = models.BooleanField(default=False)
    profile_complete = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False  # Don't let Django manage this table
        db_table = 'profiles'

    def __str__(self):
        return f"Profile for {self.user.email}"


class Role(models.Model):
    """Roles - maps to existing 'roles' table"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=50, unique=True)
    description = models.TextField(null=True, blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False  # Don't let Django manage this table
        db_table = 'roles'

    def __str__(self):
        return self.name


class Permission(models.Model):
    """Permissions - maps to existing 'permissions' table"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(null=True, blank=True)
    resource = models.CharField(max_length=20, choices=PermissionResource.choices)
    action = models.CharField(max_length=10, choices=PermissionAction.choices)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False  # Don't let Django manage this table
        db_table = 'permissions'

    def __str__(self):
        return f"{self.resource}:{self.action} - {self.name}"


class RolePermission(models.Model):
    """Junction table - maps to existing 'role_permissions' table"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    role = models.ForeignKey(Role, on_delete=models.CASCADE, related_name='role_permissions')
    permission = models.ForeignKey(Permission, on_delete=models.CASCADE, related_name='role_permissions')
    granted_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, db_column='granted_by')
    granted_at = models.DateTimeField(default=timezone.now)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = False  # Don't let Django manage this table
        db_table = 'role_permissions'
        unique_together = ['role', 'permission']

    def __str__(self):
        return f"{self.role.name} - {self.permission.name}"


class UserRole(models.Model):
    """User roles - maps to existing 'user_roles' table"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='user_roles')
    role = models.ForeignKey(Role, on_delete=models.CASCADE, related_name='user_roles')
    assigned_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='assigned_roles', db_column='assigned_by')
    assigned_at = models.DateTimeField(default=timezone.now)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False  # Don't let Django manage this table
        db_table = 'user_roles'
        unique_together = ['user', 'role', 'is_active']
        indexes = [
            models.Index(fields=['user']),
        ]

    def __str__(self):
        return f"{self.user.email} - {self.role.name}"


# Household models moved to apps.households.models
# Import from there:
#   from apps.households.models import Household, HouseholdMember
#   from apps.households.models import EmergencyContact, UserEmergencyContact


class CommunicationPreference(models.Model):
    """User communication preferences - maps to existing 'communication_preferences' table"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='communication_preferences')
    email_enabled = models.BooleanField(default=True)
    sms_enabled = models.BooleanField(default=False)
    phone_enabled = models.BooleanField(default=False)
    newsletter_enabled = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False  # Don't let Django manage this table
        db_table = 'communication_preferences'

    def __str__(self):
        return f"Communication preferences for {self.user.email}"