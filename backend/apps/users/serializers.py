"""
Serializers for users app with full field-level granularity support.
All update serializers support partial=True for single-field updates.
"""

from rest_framework import serializers
from django.contrib.auth import get_user_model
from apps.authentication.models import (
    Profile, Address, Role, UserRole, CommunicationPreference
)
from apps.households.models import Person, EmergencyContact, UserEmergencyContact

User = get_user_model()


# ============================================================================
# Person Serializers
# ============================================================================

class PersonSerializer(serializers.ModelSerializer):
    """Read serializer for Person model"""
    class Meta:
        model = Person
        fields = [
            'id', 'first_name', 'last_name', 'email', 'phone',
            'date_of_birth', 'gender', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class PersonUpdateSerializer(serializers.ModelSerializer):
    """Update serializer for Person model - all fields optional except id"""
    class Meta:
        model = Person
        fields = [
            'id', 'first_name', 'last_name', 'email', 'phone',
            'date_of_birth', 'gender'
        ]
        read_only_fields = ['id']
        extra_kwargs = {
            'first_name': {'required': False},
            'last_name': {'required': False},
            'email': {'required': False},
            'phone': {'required': False},
            'date_of_birth': {'required': False},
            'gender': {'required': False},
        }


# ============================================================================
# Address Serializers
# ============================================================================

class AddressSerializer(serializers.ModelSerializer):
    """Read serializer for Address model"""
    class Meta:
        model = Address
        fields = [
            'id', 'address_type', 'street', 'line_2', 'city', 'state',
            'zip', 'country', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class AddressCreateSerializer(serializers.ModelSerializer):
    """Create serializer for Address model"""
    class Meta:
        model = Address
        fields = [
            'address_type', 'street', 'line_2', 'city', 'state',
            'zip', 'country'
        ]


class AddressUpdateSerializer(serializers.ModelSerializer):
    """Update serializer for Address model - all fields optional except id"""
    class Meta:
        model = Address
        fields = [
            'id', 'address_type', 'street', 'line_2', 'city', 'state',
            'zip', 'country'
        ]
        read_only_fields = ['id']
        extra_kwargs = {
            'address_type': {'required': False},
            'street': {'required': False},
            'line_2': {'required': False},
            'city': {'required': False},
            'state': {'required': False},
            'zip': {'required': False},
            'country': {'required': False},
        }


# ============================================================================
# Profile Serializers
# ============================================================================

class ProfileSerializer(serializers.ModelSerializer):
    """Read serializer for Profile model with nested person and address"""
    person = PersonSerializer(read_only=True)
    address = AddressSerializer(read_only=True)

    class Meta:
        model = Profile
        fields = [
            'id', 'user_id', 'person_id', 'address_id', 'person', 'address',
            'preferred_language', 'volunteer_availability',
            'has_volunteered_before', 'profile_complete', 'days_available',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class ProfileUpdateSerializer(serializers.ModelSerializer):
    """Update serializer for Profile model - all fields optional except id"""
    class Meta:
        model = Profile
        fields = [
            'id', 'address_id', 'preferred_language', 'volunteer_availability',
            'has_volunteered_before', 'profile_complete', 'days_available'
        ]
        read_only_fields = ['id', 'user_id', 'person_id']
        extra_kwargs = {
            'address_id': {'required': False},
            'preferred_language': {'required': False},
            'volunteer_availability': {'required': False},
            'has_volunteered_before': {'required': False},
            'profile_complete': {'required': False},
            'days_available': {'required': False},
        }


# ============================================================================
# User Serializers
# ============================================================================

class UserListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for user list view"""
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'email', 'full_name', 'is_active', 'is_staff',
            'is_superuser', 'is_deleted', 'deleted_at', 'deletion_reason',
            'email_verified', 'created_at'
        ]
        read_only_fields = ['id', 'created_at', 'deleted_at']

    def get_full_name(self, obj):
        return f"{obj.first_name} {obj.last_name}".strip() if obj.first_name else obj.email


class UserDetailSerializer(serializers.ModelSerializer):
    """Detailed user serializer with nested profile"""
    profile = ProfileSerializer(read_only=True)
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'email', 'full_name', 'email_verified', 'household_id',
            'is_active', 'is_staff', 'is_superuser', 'last_login',
            'created_at', 'updated_at', 'profile'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'last_login']

    def get_full_name(self, obj):
        return f"{obj.first_name} {obj.last_name}".strip() if obj.first_name else obj.email


class UserCreateSerializer(serializers.ModelSerializer):
    """Create serializer for User model"""
    first_name = serializers.CharField(max_length=100, required=False, write_only=True)
    last_name = serializers.CharField(max_length=100, required=False, write_only=True)

    class Meta:
        model = User
        fields = ['email', 'password', 'first_name', 'last_name', 'household_id', 'is_active', 'is_staff']
        extra_kwargs = {
            'password': {'write_only': True},
        }

    def create(self, validated_data):
        # Extract person data
        first_name = validated_data.pop('first_name', '')
        last_name = validated_data.pop('last_name', '')

        # Create user
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)
        user.save()

        # Create Person record if first_name or last_name provided
        if first_name or last_name:
            person = Person.objects.create(
                first_name=first_name or '',
                last_name=last_name or '',
                email=user.email,  # Use user's email as person email
            )

            # Create Profile linking User to Person
            Profile.objects.create(
                user=user,
                person=person,
            )

        return user


class UserUpdateSerializer(serializers.ModelSerializer):
    """Update serializer for User model - all fields optional except id"""
    class Meta:
        model = User
        fields = [
            'id', 'email', 'email_verified', 'household_id',
            'is_active', 'is_staff', 'is_superuser'
        ]
        read_only_fields = ['id']
        extra_kwargs = {
            'email': {'required': False},
            'email_verified': {'required': False},
            'household_id': {'required': False},
            'is_active': {'required': False},
            'is_staff': {'required': False},
            'is_superuser': {'required': False},
        }


# ============================================================================
# Role Serializers
# ============================================================================

class RoleSerializer(serializers.ModelSerializer):
    """Read serializer for Role model"""
    class Meta:
        model = Role
        fields = ['id', 'name', 'description', 'is_active', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']


# ============================================================================
# UserRole Serializers
# ============================================================================

class UserRoleSerializer(serializers.ModelSerializer):
    """Read serializer for UserRole model with nested role"""
    role = RoleSerializer(read_only=True)

    class Meta:
        model = UserRole
        fields = [
            'id', 'user_id', 'role_id', 'role', 'assigned_by',
            'assigned_at', 'is_active', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'assigned_at', 'created_at', 'updated_at']


class UserRoleCreateSerializer(serializers.ModelSerializer):
    """Create serializer for UserRole model"""
    class Meta:
        model = UserRole
        fields = ['user_id', 'role_id', 'assigned_by', 'is_active']


class UserRoleUpdateSerializer(serializers.ModelSerializer):
    """Update serializer for UserRole model - all fields optional except id"""
    class Meta:
        model = UserRole
        fields = ['id', 'is_active']
        read_only_fields = ['id', 'user_id', 'role_id', 'assigned_by', 'assigned_at']
        extra_kwargs = {
            'is_active': {'required': False},
        }


# ============================================================================
# EmergencyContact Serializers
# ============================================================================

class EmergencyContactSerializer(serializers.ModelSerializer):
    """Read serializer for EmergencyContact model with nested person"""
    person = PersonSerializer(read_only=True)

    class Meta:
        model = EmergencyContact
        fields = [
            'id', 'person_id', 'person', 'relationship',
            'other_relationship_description', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class EmergencyContactCreateSerializer(serializers.ModelSerializer):
    """Create serializer for EmergencyContact model"""
    person = PersonSerializer()

    class Meta:
        model = EmergencyContact
        fields = ['person', 'relationship', 'other_relationship_description']

    def create(self, validated_data):
        person_data = validated_data.pop('person')
        person = Person.objects.create(**person_data)
        emergency_contact = EmergencyContact.objects.create(person=person, **validated_data)
        return emergency_contact


class EmergencyContactUpdateSerializer(serializers.ModelSerializer):
    """Update serializer for EmergencyContact model - all fields optional except id"""
    class Meta:
        model = EmergencyContact
        fields = ['id', 'relationship', 'other_relationship_description']
        read_only_fields = ['id', 'person_id']
        extra_kwargs = {
            'relationship': {'required': False},
            'other_relationship_description': {'required': False},
        }


# ============================================================================
# UserEmergencyContact Serializers
# ============================================================================

class UserEmergencyContactSerializer(serializers.ModelSerializer):
    """Read serializer for UserEmergencyContact model with nested emergency contact"""
    emergency_contact = EmergencyContactSerializer(read_only=True)

    class Meta:
        model = UserEmergencyContact
        fields = [
            'id', 'user_id', 'emergency_contact_id', 'emergency_contact',
            'priority', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class UserEmergencyContactCreateSerializer(serializers.ModelSerializer):
    """Create serializer for UserEmergencyContact model"""
    class Meta:
        model = UserEmergencyContact
        fields = ['user_id', 'emergency_contact_id', 'priority']


class UserEmergencyContactUpdateSerializer(serializers.ModelSerializer):
    """Update serializer for UserEmergencyContact model - all fields optional except id"""
    class Meta:
        model = UserEmergencyContact
        fields = ['id', 'priority']
        read_only_fields = ['id', 'user_id', 'emergency_contact_id']
        extra_kwargs = {
            'priority': {'required': False},
        }


# ============================================================================
# CommunicationPreference Serializers
# ============================================================================

class CommunicationPreferenceSerializer(serializers.ModelSerializer):
    """Read serializer for CommunicationPreference model"""
    class Meta:
        model = CommunicationPreference
        fields = [
            'id', 'user_id', 'email_enabled', 'sms_enabled',
            'phone_enabled', 'newsletter_enabled', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'user_id', 'created_at', 'updated_at']


class CommunicationPreferenceUpdateSerializer(serializers.ModelSerializer):
    """Update serializer for CommunicationPreference model - all fields optional except id"""
    class Meta:
        model = CommunicationPreference
        fields = [
            'id', 'email_enabled', 'sms_enabled',
            'phone_enabled', 'newsletter_enabled'
        ]
        read_only_fields = ['id', 'user_id']
        extra_kwargs = {
            'email_enabled': {'required': False},
            'sms_enabled': {'required': False},
            'phone_enabled': {'required': False},
            'newsletter_enabled': {'required': False},
        }
