"""
Media models for documents and image library.
"""

import uuid
from django.db import models
from django.utils import timezone
from django.contrib.auth import get_user_model

User = get_user_model()


class Document(models.Model):
    """Model for documents table - matches Azure database structure."""

    # Primary key
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    # Entity relationship - polymorphic reference
    entity_type = models.CharField(max_length=50)  # e.g., 'donation', 'volunteer', 'event'
    entity_id = models.UUIDField()  # ID of the related entity

    # Document metadata
    document_type = models.CharField(max_length=50)  # e.g., 'receipt', 'waiver', 'certificate'
    file_name = models.CharField(max_length=255)
    file_size = models.IntegerField(null=True, blank=True)  # Size in bytes
    mime_type = models.CharField(max_length=100, null=True, blank=True)

    # Azure Blob Storage references
    blob_url = models.CharField(max_length=500)
    container_name = models.CharField(max_length=100)

    # Tracking fields
    uploaded_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        db_column='uploaded_by',
        related_name='uploaded_documents'
    )
    created_at = models.DateTimeField(default=timezone.now, null=True, blank=True)

    class Meta:
        db_table = 'documents'
        managed = False  # Don't create migrations for this existing table
        ordering = ['-created_at']
        verbose_name = 'Document'
        verbose_name_plural = 'Documents'
        indexes = [
            models.Index(fields=['entity_type', 'entity_id'], name='idx_documents_entity'),
        ]

    def __str__(self):
        return f"{self.file_name} ({self.document_type})"

    @property
    def file_size_mb(self):
        """Get file size in megabytes."""
        if self.file_size:
            return round(self.file_size / (1024 * 1024), 2)
        return None

    @property
    def uploader_name(self):
        """Get the name of the user who uploaded the document."""
        if self.uploaded_by:
            return f"{self.uploaded_by.email}"
        return None


class ImageLibrary(models.Model):
    """Model for image_library table - matches Azure database structure."""

    # Primary key
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    # Image metadata
    title = models.CharField(max_length=255)
    file_name = models.CharField(max_length=255)
    file_size = models.IntegerField(null=True, blank=True)  # Size in bytes
    mime_type = models.CharField(max_length=100)
    alt_text = models.CharField(max_length=255, null=True, blank=True)

    # Azure Blob Storage references
    blob_url = models.CharField(max_length=500)
    container_name = models.CharField(max_length=100)

    # Categorization
    # Enum values: volunteer_opportunity, event, campaign, partner, general
    category = models.TextField(null=True, blank=True)
    is_active = models.BooleanField(default=True)

    # Tracking fields
    uploaded_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        db_column='uploaded_by',
        related_name='uploaded_images'
    )
    created_at = models.DateTimeField(default=timezone.now, null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True, null=True, blank=True)

    class Meta:
        db_table = 'image_library'
        managed = False  # Don't create migrations for this existing table
        ordering = ['-created_at']
        verbose_name = 'Image'
        verbose_name_plural = 'Image Library'
        indexes = [
            models.Index(fields=['is_active'], name='idx_image_library_active'),
            models.Index(fields=['category'], name='idx_image_library_category'),
            models.Index(fields=['created_at'], name='idx_image_library_created'),
            models.Index(fields=['uploaded_by'], name='idx_image_library_uploaded_by'),
        ]

    def __str__(self):
        return self.title

    @property
    def file_size_mb(self):
        """Get file size in megabytes."""
        if self.file_size:
            return round(self.file_size / (1024 * 1024), 2)
        return None

    @property
    def uploader_name(self):
        """Get the name of the user who uploaded the image."""
        if self.uploaded_by:
            return f"{self.uploaded_by.email}"
        return None
