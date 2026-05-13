"""
System Administration API Serializers
Full field-level granularity with partial=True support
"""
from rest_framework import serializers
from .models import OrganizationSettings, Integration, CommunicationSettings, AuditLog


# Organization Settings Serializers
class OrganizationSettingsSerializer(serializers.ModelSerializer):
    # Address fields from JOIN (not in model)
    address_street = serializers.CharField(required=False, allow_null=True)
    address_line_2 = serializers.CharField(required=False, allow_null=True)
    address_city = serializers.CharField(required=False, allow_null=True)
    address_state = serializers.CharField(required=False, allow_null=True)
    address_zip = serializers.CharField(required=False, allow_null=True)
    address_country = serializers.CharField(required=False, allow_null=True)

    # Logo fields from JOIN (not in model)
    logo_title = serializers.CharField(required=False, allow_null=True)
    logo_blob_url = serializers.CharField(required=False, allow_null=True)
    logo_alt_text = serializers.CharField(required=False, allow_null=True)
    logo_url = serializers.CharField(required=False, allow_null=True)

    class Meta:
        model = OrganizationSettings
        fields = '__all__'
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_field_names(self, declared_fields, info):
        """Include address and logo fields from JOIN"""
        fields = super().get_field_names(declared_fields, info)
        return fields + [
            'address_street', 'address_line_2', 'address_city',
            'address_state', 'address_zip', 'address_country',
            'logo_title', 'logo_blob_url', 'logo_alt_text', 'logo_url'
        ]


class OrganizationSettingsUpdateSerializer(serializers.ModelSerializer):
    """All fields optional for partial updates"""
    # Address fields (handled separately in view, but allow them in validation)
    address_street = serializers.CharField(required=False, allow_null=True, allow_blank=True)
    address_line_2 = serializers.CharField(required=False, allow_null=True, allow_blank=True)
    address_city = serializers.CharField(required=False, allow_null=True, allow_blank=True)
    address_state = serializers.CharField(required=False, allow_null=True, allow_blank=True)
    address_zip = serializers.CharField(required=False, allow_null=True, allow_blank=True)
    address_country = serializers.CharField(required=False, allow_null=True, allow_blank=True)

    class Meta:
        model = OrganizationSettings
        exclude = ['id', 'created_at', 'updated_at']
        extra_kwargs = {field: {'required': False} for field in [
            'name', 'logo_id', 'primary_color', 'secondary_color', 'accent_color',
            'font_family', 'heading_font_family', 'timezone', 'date_format',
            'time_format', 'currency', 'language', 'address_id', 'phone',
            'email', 'website', 'facebook_url', 'twitter_url', 'instagram_url',
            'youtube_url', 'linkedin_url'
        ]}


# Integration Serializers
class IntegrationListSerializer(serializers.ModelSerializer):
    class Meta:
        model = Integration
        fields = '__all__'
        read_only_fields = ['id', 'created_at', 'updated_at']


class IntegrationDetailSerializer(serializers.ModelSerializer):
    class Meta:
        model = Integration
        fields = '__all__'
        read_only_fields = ['id', 'created_at', 'updated_at']


class IntegrationUpdateSerializer(serializers.ModelSerializer):
    """All fields optional for partial updates"""
    class Meta:
        model = Integration
        exclude = ['id', 'created_at', 'updated_at']
        extra_kwargs = {field: {'required': False} for field in [
            'type', 'name', 'enabled', 'status', 'config', 'last_sync',
            'sync_frequency', 'error_message'
        ]}


# Communication Settings Serializers
class CommunicationSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = CommunicationSettings
        fields = '__all__'
        read_only_fields = ['id', 'created_at', 'updated_at']


class CommunicationSettingsUpdateSerializer(serializers.ModelSerializer):
    """All fields optional for partial updates"""
    class Meta:
        model = CommunicationSettings
        exclude = ['id', 'created_at', 'updated_at']
        extra_kwargs = {field: {'required': False} for field in [
            'email_provider', 'email_from_address', 'email_from_name', 'email_reply_to',
            'smtp_host', 'smtp_port', 'smtp_username', 'smtp_password_encrypted',
            'sms_provider', 'sms_from_number', 'sms_api_key_encrypted',
            'push_notifications_enabled', 'email_notifications_enabled', 'sms_notifications_enabled'
        ]}


# Audit Log Serializers (Read-Only)
class AuditLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = AuditLog
        fields = '__all__'
        read_only_fields = '__all__'  # All fields read-only
