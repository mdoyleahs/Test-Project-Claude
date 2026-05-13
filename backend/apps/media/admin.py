"""
Django admin configuration for media app.
Enables staff to manage image library and view documents.
"""

from django.contrib import admin
from django.utils.html import format_html
from .models import ImageLibrary, Document


@admin.register(ImageLibrary)
class ImageLibraryAdmin(admin.ModelAdmin):
    """Admin interface for managing image library."""

    list_display = [
        'thumbnail',
        'title',
        'category',
        'file_size_display',
        'is_active',
        'uploaded_by',
        'created_at'
    ]
    list_filter = ['category', 'is_active', 'created_at', 'uploaded_by']
    search_fields = ['title', 'file_name', 'alt_text']
    readonly_fields = [
        'id',
        'file_name',
        'file_size',
        'mime_type',
        'blob_url',
        'container_name',
        'uploaded_by',
        'created_at',
        'updated_at',
        'image_preview'
    ]
    ordering = ['-created_at']
    date_hierarchy = 'created_at'

    fieldsets = (
        ('Image Information', {
            'fields': ('title', 'alt_text', 'category', 'is_active'),
            'description': 'Editable image metadata.'
        }),
        ('Image Preview', {
            'fields': ('image_preview',),
            'description': 'Full-size image preview.'
        }),
        ('File Details', {
            'fields': ('file_name', 'file_size', 'mime_type', 'blob_url', 'container_name'),
            'classes': ('collapse',),
            'description': 'Read-only file information from Azure Blob Storage.'
        }),
        ('System Information', {
            'fields': ('id', 'uploaded_by', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

    actions = ['mark_active', 'mark_inactive']

    def thumbnail(self, obj):
        """Display thumbnail preview in list view."""
        if obj.blob_url:
            return format_html(
                '<img src="{}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 4px;" />',
                obj.blob_url
            )
        return '-'
    thumbnail.short_description = 'Preview'

    def image_preview(self, obj):
        """Display full-size image preview in detail view."""
        if obj.blob_url:
            return format_html(
                '<img src="{}" style="max-width: 500px; max-height: 500px; border: 1px solid #ddd; border-radius: 4px;" />',
                obj.blob_url
            )
        return '-'
    image_preview.short_description = 'Image Preview'

    def file_size_display(self, obj):
        """Display human-readable file size."""
        if obj.file_size:
            size_kb = obj.file_size / 1024
            if size_kb > 1024:
                return f"{size_kb / 1024:.2f} MB"
            return f"{size_kb:.2f} KB"
        return '-'
    file_size_display.short_description = 'File Size'
    file_size_display.admin_order_field = 'file_size'

    def mark_active(self, request, queryset):
        """Bulk action to mark images as active."""
        updated = queryset.update(is_active=True)
        self.message_user(request, f'{updated} image(s) marked as active.')
    mark_active.short_description = 'Mark selected as active'

    def mark_inactive(self, request, queryset):
        """Bulk action to mark images as inactive."""
        updated = queryset.update(is_active=False)
        self.message_user(request, f'{updated} image(s) marked as inactive.')
    mark_inactive.short_description = 'Mark selected as inactive'

    def get_queryset(self, request):
        """Optimize query performance with select_related."""
        qs = super().get_queryset(request)
        return qs.select_related('uploaded_by')


@admin.register(Document)
class DocumentAdmin(admin.ModelAdmin):
    """
    Admin interface for viewing documents (READ MOSTLY).
    Documents are uploaded through their entities and are mostly immutable.
    """

    list_display = [
        'file_name',
        'entity_type',
        'document_type',
        'file_size_display',
        'uploaded_by',
        'created_at'
    ]
    list_filter = ['entity_type', 'document_type', 'created_at', 'uploaded_by']
    search_fields = ['file_name', 'entity_type', 'entity_id', 'document_type']
    readonly_fields = [
        'id',
        'entity_type',
        'entity_id',
        'document_type',
        'file_name',
        'file_size',
        'mime_type',
        'blob_url',
        'container_name',
        'uploaded_by',
        'created_at'
    ]
    ordering = ['-created_at']
    date_hierarchy = 'created_at'

    fieldsets = (
        ('Document Information', {
            'fields': ('file_name', 'document_type', 'entity_type', 'entity_id'),
            'description': 'Document metadata and associated entity.'
        }),
        ('File Details', {
            'fields': ('file_size', 'mime_type', 'blob_url', 'container_name'),
            'description': 'File information from Azure Blob Storage.'
        }),
        ('System Information', {
            'fields': ('id', 'uploaded_by', 'created_at'),
            'classes': ('collapse',)
        }),
    )

    def file_size_display(self, obj):
        """Display human-readable file size."""
        if obj.file_size:
            size_kb = obj.file_size / 1024
            if size_kb > 1024:
                return f"{size_kb / 1024:.2f} MB"
            return f"{size_kb:.2f} KB"
        return '-'
    file_size_display.short_description = 'File Size'
    file_size_display.admin_order_field = 'file_size'

    def has_add_permission(self, request):
        """Prevent manual creation of documents (uploaded through entities)."""
        return False

    def has_change_permission(self, request, obj=None):
        """Prevent modification of documents (immutable once uploaded)."""
        return False

    def has_delete_permission(self, request, obj=None):
        """Allow deletion for superusers only (documents are referenced by entities)."""
        return request.user.is_superuser

    def get_queryset(self, request):
        """Optimize query performance with select_related."""
        qs = super().get_queryset(request)
        return qs.select_related('uploaded_by')
