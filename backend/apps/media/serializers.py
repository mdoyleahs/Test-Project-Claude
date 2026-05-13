"""
Serializers for media API (documents and images).
"""

from rest_framework import serializers
from .models import Document, ImageLibrary
from django.contrib.auth import get_user_model
from core.azure_storage import AzureStorage

User = get_user_model()


# ============================================================================
# DOCUMENT SERIALIZERS
# ============================================================================

class DocumentReadSerializer(serializers.ModelSerializer):
    """
    Serializer for reading document data.
    Includes computed fields and uploader information.
    """
    file_size_mb = serializers.FloatField(read_only=True)
    uploader_name = serializers.CharField(read_only=True)

    class Meta:
        model = Document
        fields = [
            'id',
            'entity_type',
            'entity_id',
            'document_type',
            'file_name',
            'file_size',
            'file_size_mb',
            'mime_type',
            'blob_url',
            'container_name',
            'uploaded_by',
            'uploader_name',
            'created_at'
        ]
        read_only_fields = [
            'id',
            'entity_type',
            'entity_id',
            'document_type',
            'file_name',
            'file_size',
            'file_size_mb',
            'mime_type',
            'blob_url',
            'container_name',
            'uploaded_by',
            'uploader_name',
            'created_at'
        ]


class DocumentListSerializer(serializers.ModelSerializer):
    """
    Serializer for listing documents.
    Simplified for list views.
    """
    file_size_mb = serializers.FloatField(read_only=True)
    uploader_name = serializers.CharField(read_only=True)

    class Meta:
        model = Document
        fields = [
            'id',
            'entity_type',
            'entity_id',
            'document_type',
            'file_name',
            'file_size_mb',
            'mime_type',
            'uploader_name',
            'created_at'
        ]
        read_only_fields = [
            'id',
            'entity_type',
            'entity_id',
            'document_type',
            'file_name',
            'file_size_mb',
            'mime_type',
            'uploader_name',
            'created_at'
        ]


class DocumentUploadSerializer(serializers.Serializer):
    """
    Serializer for uploading documents.
    Handles multipart/form-data with file upload.
    """
    file = serializers.FileField(required=True)
    entity_type = serializers.CharField(max_length=50, required=True)
    entity_id = serializers.UUIDField(required=True)
    document_type = serializers.CharField(max_length=50, required=True)
    container_name = serializers.CharField(max_length=100, required=False, default='documents')

    def validate_entity_type(self, value):
        """Validate entity_type is one of the allowed values."""
        allowed_types = ['donation', 'volunteer', 'event', 'campaign', 'partner', 'user', 'general']
        if value not in allowed_types:
            raise serializers.ValidationError(
                f"Invalid entity_type. Must be one of: {', '.join(allowed_types)}"
            )
        return value

    def validate_document_type(self, value):
        """Validate document_type is one of the allowed values."""
        allowed_types = ['receipt', 'waiver', 'certificate', 'report', 'contract', 'other']
        if value not in allowed_types:
            raise serializers.ValidationError(
                f"Invalid document_type. Must be one of: {', '.join(allowed_types)}"
            )
        return value


class DocumentUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for updating document metadata.
    Supports partial updates with field-level granularity.

    Note: This updates METADATA only, not file content.
    To replace a file, delete and re-upload.

    Modifiable fields:
    - entity_type: Entity type reference
    - entity_id: Entity ID reference
    - document_type: Document type category

    Read-only fields:
    - id, created_at (system fields)
    - file_name, file_size, mime_type (file properties - set at upload)
    - blob_url, container_name (Azure storage references)
    - uploaded_by (uploader - set at upload)
    """

    class Meta:
        model = Document
        fields = [
            'id',
            'entity_type',
            'entity_id',
            'document_type',
            'created_at'
        ]
        read_only_fields = ['id', 'created_at']

    def validate_entity_type(self, value):
        """Validate entity_type is one of the allowed values."""
        allowed_types = ['donation', 'volunteer', 'event', 'campaign', 'partner', 'user', 'general']
        if value and value not in allowed_types:
            raise serializers.ValidationError(
                f"Invalid entity_type. Must be one of: {', '.join(allowed_types)}"
            )
        return value

    def validate_document_type(self, value):
        """Validate document_type is one of the allowed values."""
        allowed_types = ['receipt', 'waiver', 'certificate', 'report', 'contract', 'other']
        if value and value not in allowed_types:
            raise serializers.ValidationError(
                f"Invalid document_type. Must be one of: {', '.join(allowed_types)}"
            )
        return value


# ============================================================================
# IMAGE LIBRARY SERIALIZERS
# ============================================================================

class ImageLibraryReadSerializer(serializers.ModelSerializer):
    """
    Serializer for reading image data.
    Includes computed fields and uploader information.
    """
    file_size_mb = serializers.FloatField(read_only=True)
    uploader_name = serializers.CharField(read_only=True)
    blob_url = serializers.SerializerMethodField()

    class Meta:
        model = ImageLibrary
        fields = [
            'id',
            'title',
            'file_name',
            'file_size',
            'file_size_mb',
            'mime_type',
            'blob_url',
            'container_name',
            'alt_text',
            'category',
            'is_active',
            'uploaded_by',
            'uploader_name',
            'created_at',
            'updated_at'
        ]
        read_only_fields = [
            'id',
            'title',
            'file_name',
            'file_size',
            'file_size_mb',
            'mime_type',
            'blob_url',
            'container_name',
            'alt_text',
            'category',
            'is_active',
            'uploaded_by',
            'uploader_name',
            'created_at',
            'updated_at'
        ]

    def get_blob_url(self, obj):
        """Construct full URL from relative blob path"""
        return AzureStorage.get_blob_url(obj.blob_url, is_public=True)


class ImageLibraryListSerializer(serializers.ModelSerializer):
    """
    Serializer for listing images.
    Simplified for list views.
    """
    file_size_mb = serializers.FloatField(read_only=True)
    blob_url = serializers.SerializerMethodField()

    class Meta:
        model = ImageLibrary
        fields = [
            'id',
            'title',
            'file_name',
            'file_size',
            'file_size_mb',
            'blob_url',
            'alt_text',
            'category',
            'is_active',
            'created_at'
        ]
        read_only_fields = [
            'id',
            'title',
            'file_name',
            'file_size',
            'file_size_mb',
            'blob_url',
            'alt_text',
            'category',
            'is_active',
            'created_at'
        ]

    def get_blob_url(self, obj):
        """Construct full URL from relative blob path"""
        return AzureStorage.get_blob_url(obj.blob_url, is_public=True)


class ImageUploadSerializer(serializers.Serializer):
    """
    Serializer for uploading images.
    Handles multipart/form-data with file upload.
    """
    file = serializers.ImageField(required=True)
    title = serializers.CharField(max_length=255, required=True)
    alt_text = serializers.CharField(max_length=255, required=False, allow_blank=True)
    category = serializers.ChoiceField(
        choices=['volunteer_opportunity', 'event', 'campaign', 'partner', 'general'],
        required=False,
        allow_null=True
    )
    is_active = serializers.BooleanField(default=True)
    container_name = serializers.CharField(max_length=100, required=False, default='website-assets')


class ImageLibraryUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for updating image metadata.
    Supports partial updates with field-level granularity.

    Note: This updates METADATA only, not image file.
    To replace an image, delete and re-upload.

    Modifiable fields:
    - title: Image title
    - alt_text: Alternative text for accessibility
    - category: Image category (volunteer_opportunity, event, campaign, partner, general)
    - is_active: Whether image is active

    Read-only fields:
    - id, created_at, updated_at (system fields)
    - file_name, file_size, mime_type (file properties - set at upload)
    - blob_url, container_name (Azure storage references)
    - uploaded_by (uploader - set at upload)
    """

    class Meta:
        model = ImageLibrary
        fields = [
            'id',
            'title',
            'alt_text',
            'category',
            'is_active',
            'created_at',
            'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def validate_category(self, value):
        """Validate category enum values."""
        valid_categories = ['volunteer_opportunity', 'event', 'campaign', 'partner', 'general']
        if value and value not in valid_categories:
            raise serializers.ValidationError(
                f"Invalid category. Must be one of: {', '.join(valid_categories)}"
            )
        return value
