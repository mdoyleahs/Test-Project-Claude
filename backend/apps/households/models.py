"""
Household Management Models

Models for managing households, household members, persons, and emergency contacts.
These models map to existing database tables.
"""
from django.db import models
from apps.users.models import User
import uuid


class Person(models.Model):
    """
    Person model - stores basic demographic information.
    """
    GENDER_CHOICES = [
        ('male', 'Male'),
        ('female', 'Female'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    email = models.EmailField(max_length=255, blank=True, null=True)
    phone = models.CharField(max_length=20, blank=True, null=True)
    date_of_birth = models.DateField(blank=True, null=True)
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'persons'
        ordering = ['last_name', 'first_name']
        indexes = [
            models.Index(fields=['email'], name='idx_persons_email'),
            models.Index(fields=['first_name', 'last_name'], name='idx_persons_name'),
        ]

    def __str__(self):
        return f"{self.first_name} {self.last_name}"

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}"


class Household(models.Model):
    """
    Household model - represents a family unit or group.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255, blank=True, null=True)
    primary_contact_user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='primary_households',
        db_column='primary_contact_user_id'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'households'
        ordering = ['name']
        indexes = [
            models.Index(fields=['primary_contact_user'], name='idx_households_primary_contact'),
        ]

    def __str__(self):
        return self.name or f"Household {self.id}"


class HouseholdMember(models.Model):
    """
    HouseholdMember model - links persons to households with relationship information.
    """
    RELATIONSHIP_CHOICES = [
        ('spouse', 'Spouse'),
        ('child', 'Child'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='household_memberships',
        db_column='user_id'
    )
    person = models.ForeignKey(
        Person,
        on_delete=models.CASCADE,
        related_name='household_memberships',
        db_column='person_id'
    )
    relationship = models.CharField(max_length=50, choices=RELATIONSHIP_CHOICES)
    household = models.ForeignKey(
        Household,
        on_delete=models.CASCADE,
        related_name='members',
        db_column='household_id'
    )
    is_minor = models.BooleanField(default=False)
    waiver_completed = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'household_members'
        ordering = ['household', 'relationship']
        indexes = [
            models.Index(fields=['household'], name='idx_hh_members_household'),
            models.Index(fields=['user'], name='idx_hh_members_user'),
            models.Index(fields=['is_minor'], name='idx_hh_members_minor'),
        ]

    def __str__(self):
        return f"{self.person.full_name} - {self.get_relationship_display()} in {self.household}"


class EmergencyContact(models.Model):
    """
    EmergencyContact model - stores emergency contact information.
    """
    RELATIONSHIP_CHOICES = [
        ('spouse', 'Spouse'),
        ('sibling', 'Sibling'),
        ('child', 'Child'),
        ('friend', 'Friend'),
        ('aunt', 'Aunt'),
        ('uncle', 'Uncle'),
        ('mother', 'Mother'),
        ('father', 'Father'),
        ('pastor', 'Pastor'),
        ('other', 'Other'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    person = models.ForeignKey(
        Person,
        on_delete=models.CASCADE,
        related_name='emergency_contacts',
        db_column='person_id'
    )
    relationship = models.CharField(max_length=50, choices=RELATIONSHIP_CHOICES)
    other_relationship_description = models.CharField(max_length=255, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'emergency_contacts'
        ordering = ['person']

    def __str__(self):
        return f"{self.person.full_name} - {self.get_relationship_display()}"


class UserEmergencyContact(models.Model):
    """
    UserEmergencyContact model - links users to their emergency contacts.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='emergency_contact_links',
        db_column='user_id'
    )
    emergency_contact = models.ForeignKey(
        EmergencyContact,
        on_delete=models.CASCADE,
        related_name='user_links',
        db_column='emergency_contact_id'
    )
    priority = models.IntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'user_emergency_contacts'
        unique_together = ['user', 'emergency_contact']
        ordering = ['user', 'priority']
        indexes = [
            models.Index(fields=['user'], name='idx_user_emerg_cont_user'),
            models.Index(fields=['emergency_contact'], name='idx_user_emerg_cont_contact'),
            models.Index(fields=['user', 'priority'], name='idx_user_emerg_cont_priority'),
        ]

    def __str__(self):
        return f"{self.user} - {self.emergency_contact.person.full_name} (Priority: {self.priority})"
