"""
Serializers for contact inquiry API.
"""

from rest_framework import serializers
from .models import ContactInquiry, Person, Address, CommunicationSettings
from django.contrib.auth import get_user_model

User = get_user_model()


class PersonSerializer(serializers.ModelSerializer):
    """Serializer for Person model."""

    class Meta:
        model = Person
        fields = [
            'id',
            'first_name',
            'last_name',
            'email',
            'phone',
            'date_of_birth',
            'gender',
            'created_at',
            'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class AddressSerializer(serializers.ModelSerializer):
    """Serializer for Address model."""

    class Meta:
        model = Address
        fields = [
            'id',
            'address_type',
            'street',
            'line_2',
            'city',
            'state',
            'zip',
            'country',
            'created_at',
            'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


# ============================================================================
# CONTACT INQUIRY SERIALIZERS
# ============================================================================

class ContactInquiryReadSerializer(serializers.ModelSerializer):
    """
    Serializer for reading contact inquiry data.
    Includes nested person and address details.
    """
    person = PersonSerializer(read_only=True)
    address = AddressSerializer(read_only=True)
    contacted_by_name = serializers.SerializerMethodField()

    class Meta:
        model = ContactInquiry
        fields = [
            'id',
            'person',
            'address',
            'preferred_contact_method',
            'best_time_to_contact',
            'message',
            'consent_given',
            'status',
            'captcha_verified',
            'notes',
            'contacted_by',
            'contacted_by_name',
            'contacted_at',
            'created_at',
            'updated_at'
        ]
        read_only_fields = [
            'id',
            'person',
            'address',
            'preferred_contact_method',
            'best_time_to_contact',
            'message',
            'consent_given',
            'status',
            'captcha_verified',
            'notes',
            'contacted_by',
            'contacted_by_name',
            'contacted_at',
            'created_at',
            'updated_at'
        ]

    def get_contacted_by_name(self, obj):
        """Get the name of the user who contacted the inquiry."""
        if obj.contacted_by:
            return f"{obj.contacted_by.first_name} {obj.contacted_by.last_name}"
        return None


class ContactInquiryListSerializer(serializers.ModelSerializer):
    """
    Serializer for listing contact inquiries.
    Simplified for admin list views.
    """
    full_name = serializers.CharField(read_only=True)
    email = serializers.CharField(read_only=True)
    phone = serializers.CharField(read_only=True)
    full_address = serializers.CharField(read_only=True)
    contacted_by_name = serializers.SerializerMethodField()

    class Meta:
        model = ContactInquiry
        fields = [
            'id',
            'full_name',
            'email',
            'phone',
            'full_address',
            'preferred_contact_method',
            'best_time_to_contact',
            'message',
            'status',
            'contacted_by_name',
            'contacted_at',
            'created_at'
        ]
        read_only_fields = [
            'id',
            'full_name',
            'email',
            'phone',
            'full_address',
            'preferred_contact_method',
            'best_time_to_contact',
            'message',
            'status',
            'contacted_by_name',
            'contacted_at',
            'created_at'
        ]

    def get_contacted_by_name(self, obj):
        """Get the name of the user who contacted the inquiry."""
        if obj.contacted_by:
            return f"{obj.contacted_by.first_name} {obj.contacted_by.last_name}"
        return None


class ContactInquiryCreateSerializer(serializers.Serializer):
    """
    Serializer for creating contact inquiries via public form.
    Handles nested person and address creation.
    """
    # Person fields
    first_name = serializers.CharField(max_length=100)
    last_name = serializers.CharField(max_length=100)
    email = serializers.EmailField(required=False, allow_blank=True)
    phone = serializers.CharField(max_length=20, required=False, allow_blank=True)
    date_of_birth = serializers.DateField(required=False, allow_null=True)
    gender = serializers.CharField(required=False, allow_blank=True, allow_null=True)

    # Address fields
    street = serializers.CharField(max_length=255)
    line_2 = serializers.CharField(max_length=255, required=False, allow_blank=True)
    city = serializers.CharField(max_length=100)
    state = serializers.CharField(max_length=50)
    zip = serializers.CharField(max_length=20)
    country = serializers.CharField(max_length=100, default='USA')

    # Inquiry fields
    preferred_contact_method = serializers.ChoiceField(
        choices=['phone', 'email', 'text']
    )
    best_time_to_contact = serializers.ChoiceField(
        choices=['morning', 'afternoon', 'evening', 'anytime', 'weekdays_only', 'weekends_only']
    )
    message = serializers.CharField()
    consent_given = serializers.BooleanField(required=True)
    captcha_verified = serializers.BooleanField(default=False)

    def validate_consent_given(self, value):
        """Ensure consent is given before submission."""
        if not value:
            raise serializers.ValidationError(
                "You must consent to being contacted to submit this form."
            )
        return value

    def validate(self, data):
        """Ensure at least email or phone is provided."""
        email = data.get('email', '').strip()
        phone = data.get('phone', '').strip()

        if not email and not phone:
            raise serializers.ValidationError(
                "You must provide at least an email address or phone number."
            )
        return data

    def create(self, validated_data):
        """Create person, address, and inquiry records."""
        # Extract person data
        person_data = {
            'first_name': validated_data['first_name'],
            'last_name': validated_data['last_name'],
            'email': validated_data.get('email') or None,
            'phone': validated_data.get('phone') or None,
            'date_of_birth': validated_data.get('date_of_birth'),
            'gender': validated_data.get('gender'),
        }
        person = Person.objects.create(**person_data)

        # Extract address data
        address_data = {
            'street': validated_data['street'],
            'line_2': validated_data.get('line_2', ''),
            'city': validated_data['city'],
            'state': validated_data['state'],
            'zip': validated_data['zip'],
            'country': validated_data.get('country', 'USA'),
        }
        address = Address.objects.create(**address_data)

        # Create inquiry
        inquiry = ContactInquiry.objects.create(
            person=person,
            address=address,
            preferred_contact_method=validated_data['preferred_contact_method'],
            best_time_to_contact=validated_data['best_time_to_contact'],
            message=validated_data['message'],
            consent_given=validated_data['consent_given'],
            captcha_verified=validated_data.get('captcha_verified', False),
            status='new'
        )

        return inquiry


class ContactInquiryUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for updating contact inquiry fields.
    Supports partial updates with field-level granularity.

    Modifiable fields:
    - status: new, in_progress, responded, closed
    - notes: Internal notes
    - contacted_by: User who handled the inquiry
    - contacted_at: Timestamp of contact

    Read-only fields:
    - id, created_at, updated_at (system fields)
    - person, address (linked records)
    - preferred_contact_method, best_time_to_contact, message (original submission)
    - consent_given, captcha_verified (submission verification)
    """

    class Meta:
        model = ContactInquiry
        fields = [
            'id',
            'status',
            'notes',
            'contacted_by',
            'contacted_at',
            'created_at',
            'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def validate_status(self, value):
        """Validate status enum values."""
        valid_statuses = ['new', 'in_progress', 'responded', 'closed']
        if value and value not in valid_statuses:
            raise serializers.ValidationError(
                f"Invalid status. Must be one of: {', '.join(valid_statuses)}"
            )
        return value


class ContactInquiryRespondSerializer(serializers.Serializer):
    """
    Serializer for marking an inquiry as responded.
    Sets status to 'responded', records who responded and when.
    """
    notes = serializers.CharField(required=False, allow_blank=True)

    def update(self, instance, validated_data):
        """Update the inquiry with response information."""
        instance.status = 'responded'
        if 'notes' in validated_data:
            instance.notes = validated_data['notes']
        instance.contacted_by = self.context['request'].user
        from django.utils import timezone
        instance.contacted_at = timezone.now()
        instance.save()
        return instance


# ============================================================================
# COMMUNICATION SETTINGS SERIALIZERS
# ============================================================================

class CommunicationSettingsReadSerializer(serializers.ModelSerializer):
    """
    Serializer for reading communication settings.
    """

    class Meta:
        model = CommunicationSettings
        fields = [
            'id',
            'email_provider',
            'email_from_address',
            'email_from_name',
            'email_reply_to',
            'smtp_host',
            'smtp_port',
            'smtp_username',
            'smtp_password_encrypted',
            'sms_provider',
            'sms_from_number',
            'sms_api_key_encrypted',
            'push_notifications_enabled',
            'email_notifications_enabled',
            'sms_notifications_enabled',
            'created_at',
            'updated_at'
        ]
        read_only_fields = [
            'id',
            'created_at',
            'updated_at'
        ]


class CommunicationSettingsUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for updating communication settings.
    Supports partial updates with field-level granularity.

    All fields are optional for partial updates.
    Any single field or combination of fields can be updated independently.

    Modifiable fields:
    - email_provider, email_from_address, email_from_name, email_reply_to
    - smtp_host, smtp_port, smtp_username, smtp_password_encrypted
    - sms_provider, sms_from_number, sms_api_key_encrypted
    - push_notifications_enabled, email_notifications_enabled, sms_notifications_enabled

    Read-only fields:
    - id, created_at, updated_at (system fields)
    """

    class Meta:
        model = CommunicationSettings
        fields = [
            'id',
            'email_provider',
            'email_from_address',
            'email_from_name',
            'email_reply_to',
            'smtp_host',
            'smtp_port',
            'smtp_username',
            'smtp_password_encrypted',
            'sms_provider',
            'sms_from_number',
            'sms_api_key_encrypted',
            'push_notifications_enabled',
            'email_notifications_enabled',
            'sms_notifications_enabled',
            'created_at',
            'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def validate_smtp_port(self, value):
        """Validate SMTP port is in valid range."""
        if value is not None and (value < 1 or value > 65535):
            raise serializers.ValidationError(
                "SMTP port must be between 1 and 65535."
            )
        return value

    def validate_email_from_address(self, value):
        """Validate email format if provided."""
        if value:
            from django.core.validators import EmailValidator
            validator = EmailValidator()
            validator(value)
        return value

    def validate_email_reply_to(self, value):
        """Validate email format if provided."""
        if value:
            from django.core.validators import EmailValidator
            validator = EmailValidator()
            validator(value)
        return value
