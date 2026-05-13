"""
Contact inquiry models for handling contact form submissions.
"""

import uuid
from django.db import models
from django.utils import timezone
from django.contrib.auth import get_user_model

User = get_user_model()


class Person(models.Model):
    """Model for persons table - matches Azure database structure."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    email = models.CharField(max_length=255, unique=True, null=True, blank=True)
    phone = models.CharField(max_length=20, null=True, blank=True)
    date_of_birth = models.DateField(null=True, blank=True)
    gender = models.TextField(null=True, blank=True)  # USER-DEFINED enum in database
    created_at = models.DateTimeField(default=timezone.now, null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True, null=True, blank=True)

    class Meta:
        db_table = 'persons'
        managed = False  # Don't create migrations for this existing table

    def __str__(self):
        return f"{self.first_name} {self.last_name}"


class Address(models.Model):
    """Model for addresses table - matches Azure database structure."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    address_type = models.TextField(null=True, blank=True)  # USER-DEFINED enum in database
    street = models.CharField(max_length=255)  # This is address_line1
    line_2 = models.CharField(max_length=255, null=True, blank=True)  # This is address_line2
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=50)
    zip = models.CharField(max_length=20, db_column='zip')  # Note: column is 'zip' not 'zip_code'
    country = models.CharField(max_length=100, default='USA', null=True, blank=True)
    created_at = models.DateTimeField(default=timezone.now, null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True, null=True, blank=True)

    class Meta:
        db_table = 'addresses'
        managed = False  # Don't create migrations for this existing table

    def __str__(self):
        return f"{self.street}, {self.city}, {self.state} {self.zip}"


class ContactInquiry(models.Model):
    """Model for storing contact form submissions - matches Azure database structure."""

    # Primary key
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    # Foreign keys to normalized tables (CASCADE to match database)
    person = models.ForeignKey(Person, on_delete=models.CASCADE, db_column='person_id')
    address = models.ForeignKey(Address, on_delete=models.CASCADE, db_column='address_id')

    # Contact preferences - TextField for USER-DEFINED enums
    # Enum values: phone, email, text
    preferred_contact_method = models.TextField()
    # Enum values: morning, afternoon, evening, anytime, weekdays_only, weekends_only
    best_time_to_contact = models.TextField()

    # Message and consent
    message = models.TextField()
    consent_given = models.BooleanField(default=False)

    # Internal fields
    # Enum values: new, in_progress, responded, closed
    status = models.TextField(default='new', null=True, blank=True)
    captcha_verified = models.BooleanField(default=False, null=True, blank=True)
    notes = models.TextField(blank=True, null=True)

    # Tracking fields
    contacted_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, db_column='contacted_by', related_name='contacted_inquiries')
    contacted_at = models.DateTimeField(null=True, blank=True)

    # Timestamps
    created_at = models.DateTimeField(default=timezone.now, null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True, null=True, blank=True)

    class Meta:
        db_table = 'contact_inquiries'  # Correct table name from Azure
        managed = False  # Don't create migrations for this existing table
        ordering = ['-created_at']
        verbose_name = 'Contact Inquiry'
        verbose_name_plural = 'Contact Inquiries'

    def __str__(self):
        return f"{self.person.first_name} {self.person.last_name} - {self.created_at.strftime('%Y-%m-%d')}"

    @property
    def full_name(self):
        """Get the full name of the contact."""
        return f"{self.person.first_name} {self.person.last_name}"

    @property
    def full_address(self):
        """Get the formatted full address."""
        address = self.address.street
        if self.address.line_2:
            address += f", {self.address.line_2}"
        address += f", {self.address.city}, {self.address.state} {self.address.zip}, {self.address.country}"
        return address

    @property
    def email(self):
        """Get email from person."""
        return self.person.email

    @property
    def phone(self):
        """Get phone from person."""
        return self.person.phone

    @property
    def first_name(self):
        """Get first name from person."""
        return self.person.first_name

    @property
    def last_name(self):
        """Get last name from person."""
        return self.person.last_name


class CommunicationSettings(models.Model):
    """Model for communication settings - matches Azure database structure."""

    # Primary key
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    # Email settings
    email_provider = models.CharField(max_length=50, null=True, blank=True)
    email_from_address = models.CharField(max_length=255, null=True, blank=True)
    email_from_name = models.CharField(max_length=255, null=True, blank=True)
    email_reply_to = models.CharField(max_length=255, null=True, blank=True)
    smtp_host = models.CharField(max_length=255, null=True, blank=True)
    smtp_port = models.IntegerField(null=True, blank=True)
    smtp_username = models.CharField(max_length=255, null=True, blank=True)
    smtp_password_encrypted = models.TextField(null=True, blank=True)

    # SMS settings
    sms_provider = models.CharField(max_length=50, null=True, blank=True)
    sms_from_number = models.CharField(max_length=20, null=True, blank=True)
    sms_api_key_encrypted = models.TextField(null=True, blank=True)

    # Notification toggles
    push_notifications_enabled = models.BooleanField(default=False)
    email_notifications_enabled = models.BooleanField(default=True)
    sms_notifications_enabled = models.BooleanField(default=False)

    # Timestamps
    created_at = models.DateTimeField(default=timezone.now, null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True, null=True, blank=True)

    class Meta:
        db_table = 'communication_settings'
        managed = False  # Don't create migrations for this existing table
        verbose_name = 'Communication Settings'
        verbose_name_plural = 'Communication Settings'

    def __str__(self):
        return f"Communication Settings ({self.id})"