"""
Serializers for Waivers API with full field-level granularity.

All Update serializers use partial=True to enable updating any single field
without affecting others.
"""

from rest_framework import serializers
from .models import WaiverTemplates, WaiverSubmissions, WaiverSettings, WaiverTemplateField
from apps.authentication.models import User


# ==========================================
# WAIVER TEMPLATES SERIALIZERS
# ==========================================

class WaiverTemplateReadSerializer(serializers.ModelSerializer):
    """Full waiver template details for read operations."""
    created_by_name = serializers.SerializerMethodField()
    updated_by_name = serializers.SerializerMethodField()
    submission_count = serializers.SerializerMethodField()
    field_count = serializers.SerializerMethodField()

    class Meta:
        model = WaiverTemplates
        fields = [
            'id', 'waiver_type', 'title', 'content', 'document', 'version', 'is_active',
            'effective_date', 'created_by', 'created_by_name', 'updated_by',
            'updated_by_name', 'created_at', 'updated_at', 'submission_count', 'field_count'
        ]

    def get_created_by_name(self, obj):
        if obj.created_by:
            return f"{obj.created_by.first_name} {obj.created_by.last_name}".strip()
        return None

    def get_updated_by_name(self, obj):
        if obj.updated_by:
            return f"{obj.updated_by.first_name} {obj.updated_by.last_name}".strip()
        return None

    def get_submission_count(self, obj):
        return obj.submissions.count()

    def get_field_count(self, obj):
        return obj.fields.count()


class WaiverTemplateListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for listing waiver templates."""
    created_by_name = serializers.SerializerMethodField()
    submission_count = serializers.SerializerMethodField()

    class Meta:
        model = WaiverTemplates
        fields = [
            'id', 'waiver_type', 'title', 'version', 'is_active',
            'effective_date', 'created_by_name', 'created_at', 'submission_count'
        ]

    def get_created_by_name(self, obj):
        if obj.created_by:
            return f"{obj.created_by.first_name} {obj.created_by.last_name}".strip()
        return None

    def get_submission_count(self, obj):
        return obj.submissions.count()


class WaiverTemplateCreateSerializer(serializers.ModelSerializer):
    """Create new waiver template."""

    class Meta:
        model = WaiverTemplates
        fields = [
            'waiver_type', 'title', 'content', 'document', 'version', 'is_active',
            'effective_date', 'created_by', 'updated_by'
        ]

    def validate_waiver_type(self, value):
        valid_types = ['adult', 'minor']
        if value and value not in valid_types:
            raise serializers.ValidationError(
                f"Invalid waiver_type. Must be one of: {', '.join(valid_types)}"
            )
        return value


class WaiverTemplateUpdateSerializer(serializers.ModelSerializer):
    """Supports partial updates with field-level granularity.

    Modifiable fields:
    - title: Template title
    - content: HTML/text content of waiver
    - document: PDF document reference
    - version: Version number
    - is_active: Active status
    - effective_date: Date when template becomes effective
    - updated_by: User making the update

    Read-only fields:
    - id: System-generated UUID
    - waiver_type: Cannot change type after creation
    - created_by: Original creator
    - created_at: Creation timestamp
    - updated_at: Auto-updated timestamp
    """

    class Meta:
        model = WaiverTemplates
        fields = [
            'id', 'title', 'content', 'document', 'version', 'is_active',
            'effective_date', 'updated_by', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


# ==========================================
# WAIVER SUBMISSIONS SERIALIZERS
# ==========================================

class WaiverSubmissionReadSerializer(serializers.ModelSerializer):
    """Full waiver submission details for read operations."""
    template_title = serializers.CharField(source='template.title', read_only=True)
    template_type = serializers.CharField(source='template.waiver_type', read_only=True)
    user_name = serializers.SerializerMethodField()
    household_member_name = serializers.SerializerMethodField()

    class Meta:
        model = WaiverSubmissions
        fields = [
            'id', 'template', 'template_title', 'template_type', 'user', 'user_name',
            'household_member', 'household_member_name', 'signed_pdf_url',
            'signature_image_url', 'signature_data', 'signed_at', 'expires_at',
            'is_expired', 'ip_address', 'user_agent', 'created_at'
        ]

    def get_user_name(self, obj):
        if obj.user:
            return f"{obj.user.first_name} {obj.user.last_name}".strip()
        return None

    def get_household_member_name(self, obj):
        if obj.household_member:
            return f"{obj.household_member.first_name} {obj.household_member.last_name}".strip()
        return None


class WaiverSubmissionListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for listing waiver submissions."""
    template_title = serializers.CharField(source='template.title', read_only=True)
    template_type = serializers.CharField(source='template.waiver_type', read_only=True)
    user_name = serializers.SerializerMethodField()
    household_member_name = serializers.SerializerMethodField()

    class Meta:
        model = WaiverSubmissions
        fields = [
            'id', 'template_title', 'template_type', 'user', 'user_name',
            'household_member', 'household_member_name', 'signed_at',
            'expires_at', 'is_expired', 'created_at'
        ]

    def get_user_name(self, obj):
        if obj.user:
            return f"{obj.user.first_name} {obj.user.last_name}".strip()
        return None

    def get_household_member_name(self, obj):
        if obj.household_member:
            return f"{obj.household_member.first_name} {obj.household_member.last_name}".strip()
        return None


class WaiverSubmissionCreateSerializer(serializers.ModelSerializer):
    """Submit a signed waiver."""

    class Meta:
        model = WaiverSubmissions
        fields = [
            'template', 'user', 'household_member', 'signed_pdf_url',
            'signature_image_url', 'signature_data', 'expires_at',
            'ip_address', 'user_agent'
        ]


class WaiverSubmissionUpdateSerializer(serializers.ModelSerializer):
    """Supports partial updates with field-level granularity.

    Modifiable fields (admin only):
    - is_expired: Manually mark as expired
    - expires_at: Update expiration date

    Read-only fields (legal compliance):
    - id: System-generated UUID
    - template: Cannot change template after submission
    - user: Cannot change user after submission
    - household_member: Cannot change household member
    - signed_pdf_url: Immutable signed document
    - signature_image_url: Immutable signature image
    - signature_data: Immutable signature data
    - signed_at: Original signature timestamp
    - ip_address: Immutable for legal compliance
    - user_agent: Immutable for legal compliance
    - created_at: Creation timestamp

    Note: Most fields are read-only to preserve legal integrity of the signed document.
    """

    class Meta:
        model = WaiverSubmissions
        fields = [
            'id', 'is_expired', 'expires_at', 'signed_at',
            'ip_address', 'created_at'
        ]
        read_only_fields = ['id', 'signed_at', 'ip_address', 'created_at']


# ==========================================
# WAIVER SETTINGS SERIALIZERS
# ==========================================

class WaiverSettingsReadSerializer(serializers.ModelSerializer):
    """Full waiver settings details for read operations."""
    updated_by_name = serializers.SerializerMethodField()

    class Meta:
        model = WaiverSettings
        fields = [
            'id', 'waiver_expiration_days', 'send_expiration_reminder',
            'reminder_days_before_expiration', 'updated_by', 'updated_by_name',
            'updated_at'
        ]

    def get_updated_by_name(self, obj):
        if obj.updated_by:
            return f"{obj.updated_by.first_name} {obj.updated_by.last_name}".strip()
        return None


class WaiverSettingsUpdateSerializer(serializers.ModelSerializer):
    """Supports partial updates with field-level granularity.

    Modifiable fields:
    - waiver_expiration_days: Number of days until waiver expires
    - send_expiration_reminder: Whether to send expiration reminders
    - reminder_days_before_expiration: Days before expiration to send reminder
    - updated_by: User making the update

    Read-only fields:
    - id: System-generated UUID
    - updated_at: Auto-updated timestamp
    """

    class Meta:
        model = WaiverSettings
        fields = [
            'id', 'waiver_expiration_days', 'send_expiration_reminder',
            'reminder_days_before_expiration', 'updated_by', 'updated_at'
        ]
        read_only_fields = ['id', 'updated_at']

    def validate_waiver_expiration_days(self, value):
        if value is not None and value < 1:
            raise serializers.ValidationError("Expiration days must be at least 1")
        return value

    def validate_reminder_days_before_expiration(self, value):
        if value is not None and value < 0:
            raise serializers.ValidationError("Reminder days cannot be negative")
        return value


# ==========================================
# WAIVER TEMPLATE FIELDS SERIALIZERS
# ==========================================

class WaiverTemplateFieldReadSerializer(serializers.ModelSerializer):
    """Full waiver template field details for read operations."""
    template_title = serializers.CharField(source='template.title', read_only=True)
    created_by_name = serializers.SerializerMethodField()
    updated_by_name = serializers.SerializerMethodField()

    class Meta:
        model = WaiverTemplateField
        fields = [
            'id', 'template', 'template_title', 'field_name', 'field_label',
            'field_type', 'page_number', 'x_position', 'y_position', 'width',
            'height', 'required', 'autofill_key', 'assigned_to', 'created_by',
            'created_by_name', 'updated_by', 'updated_by_name', 'created_at',
            'updated_at'
        ]

    def get_created_by_name(self, obj):
        if obj.created_by:
            return f"{obj.created_by.first_name} {obj.created_by.last_name}".strip()
        return None

    def get_updated_by_name(self, obj):
        if obj.updated_by:
            return f"{obj.updated_by.first_name} {obj.updated_by.last_name}".strip()
        return None


class WaiverTemplateFieldListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for listing waiver template fields."""
    template_title = serializers.CharField(source='template.title', read_only=True)

    class Meta:
        model = WaiverTemplateField
        fields = [
            'id', 'template', 'template_title', 'field_name', 'field_label',
            'field_type', 'page_number', 'required', 'assigned_to', 'created_at'
        ]


class WaiverTemplateFieldCreateSerializer(serializers.ModelSerializer):
    """Create new waiver template field."""

    class Meta:
        model = WaiverTemplateField
        fields = [
            'template', 'field_name', 'field_label', 'field_type', 'page_number',
            'x_position', 'y_position', 'width', 'height', 'required',
            'autofill_key', 'assigned_to', 'created_by', 'updated_by'
        ]

    def validate_field_type(self, value):
        valid_types = ['text', 'signature', 'date', 'checkbox', 'textarea', 'select', 'radio']
        if value and value not in valid_types:
            raise serializers.ValidationError(
                f"Invalid field_type. Must be one of: {', '.join(valid_types)}"
            )
        return value

    def validate_assigned_to(self, value):
        if value:
            valid_assignees = ['user', 'minor', 'parent']
            if value not in valid_assignees:
                raise serializers.ValidationError(
                    f"Invalid assigned_to. Must be one of: {', '.join(valid_assignees)}"
                )
        return value


class WaiverTemplateFieldUpdateSerializer(serializers.ModelSerializer):
    """Supports partial updates with field-level granularity.

    Modifiable fields:
    - field_name: Internal identifier
    - field_label: Display label
    - field_type: Type of field (text, signature, date, etc.)
    - page_number: PDF page number
    - x_position, y_position: Field position
    - width, height: Field dimensions
    - required: Whether field is required
    - autofill_key: Key for auto-filling
    - assigned_to: Who fills this field
    - updated_by: User making the update

    Read-only fields:
    - id: System-generated UUID
    - template: Cannot change template after creation
    - created_by: Original creator
    - created_at: Creation timestamp
    - updated_at: Auto-updated timestamp
    """

    class Meta:
        model = WaiverTemplateField
        fields = [
            'id', 'field_name', 'field_label', 'field_type', 'page_number',
            'x_position', 'y_position', 'width', 'height', 'required',
            'autofill_key', 'assigned_to', 'updated_by', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def validate_field_type(self, value):
        valid_types = ['text', 'signature', 'date', 'checkbox', 'textarea', 'select', 'radio']
        if value and value not in valid_types:
            raise serializers.ValidationError(
                f"Invalid field_type. Must be one of: {', '.join(valid_types)}"
            )
        return value

    def validate_assigned_to(self, value):
        if value:
            valid_assignees = ['user', 'minor', 'parent']
            if value not in valid_assignees:
                raise serializers.ValidationError(
                    f"Invalid assigned_to. Must be one of: {', '.join(valid_assignees)}"
                )
        return value
