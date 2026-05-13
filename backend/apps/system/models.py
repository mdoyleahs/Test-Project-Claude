"""
System Administration Models
Matches database schema exactly with managed = False
"""
from django.db import models
import uuid


class OrganizationSettings(models.Model):
    """Organization settings and configuration - matches database schema exactly"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255)
    logo_id = models.UUIDField(db_column='logo_id', null=True, blank=True)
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
    address_id = models.UUIDField(db_column='address_id', null=True, blank=True)
    phone = models.CharField(max_length=20, null=True, blank=True)
    email = models.CharField(max_length=255, null=True, blank=True)
    website = models.CharField(max_length=500, null=True, blank=True)
    facebook_url = models.CharField(max_length=500, null=True, blank=True)
    twitter_url = models.CharField(max_length=500, null=True, blank=True)
    instagram_url = models.CharField(max_length=500, null=True, blank=True)
    youtube_url = models.CharField(max_length=500, null=True, blank=True)
    linkedin_url = models.CharField(max_length=500, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'organization_settings'
        managed = False
        verbose_name = 'Organization Settings'
        verbose_name_plural = 'Organization Settings'


class Integration(models.Model):
    """Third-party integrations configuration - matches database schema exactly"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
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
        db_table = 'integrations'
        managed = False
        verbose_name = 'Integration'
        verbose_name_plural = 'Integrations'
        indexes = [
            models.Index(fields=['enabled']),
            models.Index(fields=['type']),
        ]


class CommunicationSettings(models.Model):
    """Communication settings for email/SMS providers - matches database schema exactly"""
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
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'communication_settings'
        managed = False
        verbose_name = 'Communication Settings'
        verbose_name_plural = 'Communication Settings'


class AuditLog(models.Model):
    """Audit logs for tracking changes - READ ONLY - matches database schema exactly"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    table_name = models.CharField(max_length=100)
    record_id = models.UUIDField()
    action = models.CharField(max_length=20)  # INSERT, UPDATE, DELETE
    user_id = models.UUIDField(db_column='user_id', null=True, blank=True)
    old_values = models.JSONField(null=True, blank=True)
    new_values = models.JSONField(null=True, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'audit_logs'
        managed = False
        verbose_name = 'Audit Log'
        verbose_name_plural = 'Audit Logs'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user_id']),
            models.Index(fields=['created_at']),
            models.Index(fields=['table_name', 'record_id']),
        ]
