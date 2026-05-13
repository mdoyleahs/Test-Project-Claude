"""
Serializers for authentication and user management.
"""

import logging
from rest_framework import serializers
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from django.db import transaction
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

logger = logging.getLogger(__name__)
from .models import (
    User, Profile, Address, Role, Permission,
    UserRole, CommunicationPreference
)
from apps.households.models import Person, HouseholdMember, EmergencyContact, UserEmergencyContact


class PersonSerializer(serializers.ModelSerializer):
    """Serializer for Person model"""
    class Meta:
        model = Person
        fields = ['id', 'first_name', 'last_name', 'email', 'phone', 'date_of_birth', 'gender']
        read_only_fields = ['id']


class AddressSerializer(serializers.ModelSerializer):
    """Serializer for Address model"""
    class Meta:
        model = Address
        fields = ['id', 'address_type', 'street', 'line_2', 'city', 'state', 'zip', 'country']
        read_only_fields = ['id']


class PermissionSerializer(serializers.ModelSerializer):
    """Serializer for Permission model"""
    class Meta:
        model = Permission
        fields = ['id', 'name', 'description', 'resource', 'action', 'is_active']
        read_only_fields = ['id']


class RoleSerializer(serializers.ModelSerializer):
    """Serializer for Role model"""
    permissions = PermissionSerializer(many=True, read_only=True, source='role_permissions.permission')

    class Meta:
        model = Role
        fields = ['id', 'name', 'description', 'is_active', 'permissions']
        read_only_fields = ['id']


class UserRoleSerializer(serializers.ModelSerializer):
    """Serializer for UserRole model"""
    role = RoleSerializer(read_only=True)
    role_id = serializers.UUIDField(write_only=True)

    class Meta:
        model = UserRole
        fields = ['id', 'role', 'role_id', 'assigned_at', 'is_active']
        read_only_fields = ['id', 'assigned_at']


class CommunicationPreferenceSerializer(serializers.ModelSerializer):
    """Serializer for Communication Preferences"""
    class Meta:
        model = CommunicationPreference
        fields = ['email_enabled', 'sms_enabled', 'phone_enabled', 'newsletter_enabled']


class ProfileSerializer(serializers.ModelSerializer):
    """Serializer for user profile"""
    person = PersonSerializer()
    address = AddressSerializer(required=False, allow_null=True)

    class Meta:
        model = Profile
        fields = [
            'id', 'person', 'address', 'preferred_language',
            'volunteer_availability', 'days_available', 'has_volunteered_before', 'profile_complete'
        ]
        read_only_fields = ['id']



class EmergencyContactSerializer(serializers.ModelSerializer):
    """Serializer for emergency contacts - includes other_relationship_description"""
    person = PersonSerializer()

    class Meta:
        model = EmergencyContact
        fields = ['id', 'person', 'relationship', 'other_relationship_description', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']

    def create(self, validated_data):
        person_data = validated_data.pop('person')
        person = Person.objects.create(**person_data)
        emergency_contact = EmergencyContact.objects.create(person=person, **validated_data)
        return emergency_contact


class UserEmergencyContactSerializer(serializers.ModelSerializer):
    """Serializer for user emergency contact links"""
    emergency_contact = EmergencyContactSerializer(read_only=True)

    class Meta:
        model = UserEmergencyContact
        fields = ['id', 'emergency_contact', 'priority', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']


class UserSerializer(serializers.ModelSerializer):
    """Serializer for User model - read operations"""
    profile = ProfileSerializer(read_only=True)
    roles = UserRoleSerializer(many=True, read_only=True, source='user_roles')
    emergency_contacts = UserEmergencyContactSerializer(many=True, read_only=True, source='emergency_contact_links')
    communication_preferences = CommunicationPreferenceSerializer(read_only=True)

    class Meta:
        model = User
        fields = [
            'id', 'email', 'email_verified', 'is_active',
            'last_login', 'created_at', 'updated_at',
            'profile', 'roles',
            'emergency_contacts', 'communication_preferences'
        ]
        read_only_fields = [
            'id', 'email_verified', 'last_login',
            'created_at', 'updated_at'
        ]


class UserRegistrationSerializer(serializers.ModelSerializer):
    """Serializer for user registration"""
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    password_confirm = serializers.CharField(write_only=True, required=True)
    first_name = serializers.CharField(required=True)
    last_name = serializers.CharField(required=True)
    phone = serializers.CharField(required=False, allow_blank=True)
    date_of_birth = serializers.DateField(required=False, allow_null=True)

    class Meta:
        model = User
        fields = [
            'email', 'password', 'password_confirm',
            'first_name', 'last_name', 'phone', 'date_of_birth'
        ]

    def validate(self, attrs):
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError({"password": "Password fields didn't match."})
        return attrs

    @transaction.atomic
    def create(self, validated_data):
        logger.info(f"Creating user with email: {validated_data.get('email')}")

        try:
            # Extract user-specific data
            email = validated_data['email']
            password = validated_data['password']

            # Extract person-specific data
            first_name = validated_data['first_name']
            last_name = validated_data['last_name']
            phone = validated_data.get('phone', '')
            date_of_birth = validated_data.get('date_of_birth')

            logger.info("Creating Person record...")
            # Create Person
            person = Person.objects.create(
                first_name=first_name,
                last_name=last_name,
                email=email,
                phone=phone,
                date_of_birth=date_of_birth
            )
            logger.info(f"Person created with ID: {person.id}")

            logger.info("Creating User record...")
            # Create User
            user = User.objects.create_user(
                email=email,
                password=password
            )
            logger.info(f"User created with ID: {user.id}")

            logger.info("Creating Profile record...")
            # Create Profile linking User to Person
            Profile.objects.create(
                user=user,
                person=person
            )

            logger.info(f"User registration complete for {email}")
            return user
        except Exception as e:
            logger.error(f"Error creating user: {str(e)}", exc_info=True)
            raise


class LoginSerializer(serializers.Serializer):
    """Serializer for user login"""
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        email = attrs.get('email')
        password = attrs.get('password')

        if email and password:
            # Try to authenticate the user
            user = authenticate(username=email, password=password)

            if not user:
                raise serializers.ValidationError('Unable to log in with provided credentials.')

            if not user.is_active:
                raise serializers.ValidationError('User account is disabled.')

            if user.is_deleted:
                raise serializers.ValidationError('This account has been deleted and cannot be used to log in.')

            attrs['user'] = user
            return attrs
        else:
            raise serializers.ValidationError('Must include "email" and "password".')


class PasswordChangeSerializer(serializers.Serializer):
    """Serializer for changing password"""
    old_password = serializers.CharField(write_only=True, required=True)
    new_password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    new_password_confirm = serializers.CharField(write_only=True, required=True)

    def validate(self, attrs):
        if attrs['new_password'] != attrs['new_password_confirm']:
            raise serializers.ValidationError({"new_password": "Password fields didn't match."})
        return attrs

    def validate_old_password(self, value):
        user = self.context['request'].user
        if not user.check_password(value):
            raise serializers.ValidationError("Old password is not correct")
        return value

    def save(self, **kwargs):
        user = self.context['request'].user
        user.set_password(self.validated_data['new_password'])
        user.save()
        return user


class PasswordResetRequestSerializer(serializers.Serializer):
    """Serializer for requesting password reset"""
    email = serializers.EmailField()

    def validate_email(self, value):
        if not User.active.filter(email=value).exists():
            raise serializers.ValidationError("No user found with this email address.")
        return value


class PasswordResetConfirmSerializer(serializers.Serializer):
    """Serializer for confirming password reset"""
    token = serializers.CharField()
    new_password = serializers.CharField(write_only=True, validators=[validate_password])
    new_password_confirm = serializers.CharField(write_only=True)

    def validate(self, attrs):
        if attrs['new_password'] != attrs['new_password_confirm']:
            raise serializers.ValidationError({"new_password": "Password fields didn't match."})
        return attrs


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    """Custom JWT token serializer that adds user data and roles"""

    username_field = 'email'  # Use email instead of username

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)

        # Add custom claims to the token
        token['email'] = user.email

        # Add user roles for frontend RBAC
        roles = []

        # Check Django's built-in admin fields
        if user.is_superuser:
            roles.append('super_admin')
        if user.is_staff:
            roles.append('admin')
            roles.append('staff')

        # Also check UserRole table for additional roles
        user_roles = UserRole.objects.filter(
            user=user,
            is_active=True
        ).select_related('role').values_list('role__name', flat=True)
        roles.extend(user_roles)

        # Remove duplicates while preserving order
        token['roles'] = list(dict.fromkeys(roles))

        return token

    def validate(self, attrs):
        from django.contrib.auth import authenticate
        from rest_framework.exceptions import AuthenticationFailed

        # The parent class expects 'username' field, but we use 'email'
        # So we need to map email to username for the parent validation
        email = attrs.get('email')
        password = attrs.get('password')

        if not email or not password:
            raise serializers.ValidationError({'detail': 'Must include "email" and "password"'})

        # Check if user exists
        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            raise AuthenticationFailed({'detail': 'No account found with this email address. Please check your email or register for a new account.'})

        # Check if user is active
        if not user.is_active:
            raise AuthenticationFailed({'detail': 'Your account has been deactivated. Please contact support for assistance.'})

        if user.is_deleted:
            raise serializers.ValidationError('This account has been deleted and cannot be used to log in.')

        # Try to authenticate with password
        authenticated_user = authenticate(username=email, password=password)
        if not authenticated_user:
            raise AuthenticationFailed({'detail': 'Incorrect password. Please check your password and try again.'})

        # Map email to username for parent class
        attrs['username'] = email

        # Call parent validation which handles authentication
        data = super().validate(attrs)

        # Get the authenticated user from the parent validation
        user = self.user

        # Add user info to response
        data['user'] = {
            'id': str(user.id),
            'email': user.email,
            'first_name': user.first_name,
            'last_name': user.last_name,
            'is_staff': user.is_staff,
            'is_superuser': user.is_superuser,
        }

        return data