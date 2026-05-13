"""
Views for media API (documents and images).
"""

import logging
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.parsers import MultiPartParser, FormParser
from django.shortcuts import get_object_or_404

from .models import Document, ImageLibrary
from .serializers import (
    DocumentReadSerializer,
    DocumentListSerializer,
    DocumentUploadSerializer,
    DocumentUpdateSerializer,
    ImageLibraryReadSerializer,
    ImageLibraryListSerializer,
    ImageUploadSerializer,
    ImageLibraryUpdateSerializer
)
from core.azure_storage import azure_storage

logger = logging.getLogger(__name__)


# ============================================================================
# DOCUMENT VIEWS
# ============================================================================

class DocumentUploadView(APIView):
    """
    Upload a document to Azure Blob Storage.
    POST /api/media/upload/

    Handles multipart/form-data file uploads.
    """
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        """Upload a document file."""
        serializer = DocumentUploadSerializer(data=request.data)

        if serializer.is_valid():
            file = serializer.validated_data['file']
            entity_type = serializer.validated_data['entity_type']
            entity_id = serializer.validated_data['entity_id']
            document_type = serializer.validated_data['document_type']
            container_name = serializer.validated_data.get('container_name', 'documents')

            # Upload to Azure
            upload_result = azure_storage.upload_file(
                file=file,
                container_name=container_name,
                is_public=False
            )

            if not upload_result.get('success'):
                return Response(
                    {'error': upload_result.get('error', 'Upload failed')},
                    status=status.HTTP_500_INTERNAL_SERVER_ERROR
                )

            # Create database record
            document = Document.objects.create(
                entity_type=entity_type,
                entity_id=entity_id,
                document_type=document_type,
                file_name=file.name,
                file_size=file.size,
                mime_type=file.content_type,
                blob_url=upload_result['blob_path'],  # Store relative path
                container_name=container_name,
                uploaded_by=request.user
            )

            logger.info(f"Document uploaded: {document.id} by {request.user}")

            response_serializer = DocumentReadSerializer(document)
            return Response(response_serializer.data, status=status.HTTP_201_CREATED)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class DocumentListView(APIView):
    """
    List all documents with optional filtering.
    GET /api/media/documents/
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        """Get list of documents with optional filters."""
        documents = Document.objects.select_related('uploaded_by').all()

        # Apply filters
        entity_type = request.query_params.get('entity_type')
        if entity_type:
            documents = documents.filter(entity_type=entity_type)

        entity_id = request.query_params.get('entity_id')
        if entity_id:
            documents = documents.filter(entity_id=entity_id)

        document_type = request.query_params.get('document_type')
        if document_type:
            documents = documents.filter(document_type=document_type)

        # Order by creation date (newest first)
        documents = documents.order_by('-created_at')

        serializer = DocumentListSerializer(documents, many=True)
        return Response(serializer.data)


class DocumentDetailView(APIView):
    """
    Get document details.
    GET /api/media/documents/<doc_id>/
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, doc_id):
        """Get detailed information about a specific document."""
        document = get_object_or_404(
            Document.objects.select_related('uploaded_by'),
            id=doc_id
        )
        serializer = DocumentReadSerializer(document)
        return Response(serializer.data)


class DocumentUpdateView(APIView):
    """
    Update document metadata.
    PATCH /api/media/documents/<doc_id>/update/

    Supports partial updates with field-level granularity.
    Updates metadata only, not file content.

    Modifiable fields:
    - entity_type: Entity type reference
    - entity_id: Entity ID reference
    - document_type: Document type category
    """
    permission_classes = [IsAuthenticated]

    def patch(self, request, doc_id):
        """Update specific metadata fields of a document."""
        document = get_object_or_404(Document, id=doc_id)

        serializer = DocumentUpdateSerializer(
            document,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()
            logger.info(f"Document {doc_id} metadata updated by {request.user}")

            # Return full document data
            response_serializer = DocumentReadSerializer(document)
            return Response(response_serializer.data)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class DocumentDeleteView(APIView):
    """
    Delete a document.
    DELETE /api/media/documents/<doc_id>/

    Deletes both the database record and the file from Azure Blob Storage.
    """
    permission_classes = [IsAuthenticated]

    def delete(self, request, doc_id):
        """Delete a document and its file from storage."""
        document = get_object_or_404(Document, id=doc_id)

        # Extract filename from blob_url for deletion
        file_name = document.file_name
        container_name = document.container_name

        # Delete from database first
        document_info = f"{document.file_name} ({doc_id})"
        document.delete()

        # Try to delete from Azure (non-blocking)
        try:
            azure_storage.delete_file(file_name, container_name)
        except Exception as e:
            logger.warning(f"Failed to delete file from Azure: {str(e)}")

        logger.info(f"Document deleted by {request.user}: {document_info}")

        return Response(
            {'message': 'Document deleted successfully'},
            status=status.HTTP_204_NO_CONTENT
        )


# ============================================================================
# IMAGE LIBRARY VIEWS
# ============================================================================

class ImageUploadView(APIView):
    """
    Upload an image to Azure Blob Storage.
    POST /api/media/images/upload/

    Handles multipart/form-data file uploads.
    """
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        """Upload an image file."""
        serializer = ImageUploadSerializer(data=request.data)

        if serializer.is_valid():
            file = serializer.validated_data['file']
            title = serializer.validated_data['title']
            alt_text = serializer.validated_data.get('alt_text', '')
            category = serializer.validated_data.get('category')
            is_active = serializer.validated_data.get('is_active', True)
            container_name = serializer.validated_data.get('container_name', 'website-assets')

            # Upload to Azure (public container for images)
            upload_result = azure_storage.upload_file(
                file=file,
                container_name=container_name,
                is_public=True
            )

            if not upload_result.get('success'):
                return Response(
                    {'error': upload_result.get('error', 'Upload failed')},
                    status=status.HTTP_500_INTERNAL_SERVER_ERROR
                )

            # Create database record
            image = ImageLibrary.objects.create(
                title=title,
                file_name=file.name,
                file_size=file.size,
                mime_type=file.content_type,
                blob_url=upload_result['blob_path'],  # Store relative path
                container_name=container_name,
                alt_text=alt_text,
                category=category,
                is_active=is_active,
                uploaded_by=request.user
            )

            logger.info(f"Image uploaded: {image.id} by {request.user}")

            response_serializer = ImageLibraryReadSerializer(image)
            return Response(response_serializer.data, status=status.HTTP_201_CREATED)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ImageListView(APIView):
    """
    List all images with optional filtering.
    GET /api/media/images/
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        """Get list of images with optional filters."""
        images = ImageLibrary.objects.select_related('uploaded_by').all()

        # Apply filters
        category = request.query_params.get('category')
        if category:
            images = images.filter(category=category)

        is_active = request.query_params.get('is_active')
        if is_active is not None:
            is_active_bool = is_active.lower() == 'true'
            images = images.filter(is_active=is_active_bool)

        # Order by creation date (newest first)
        images = images.order_by('-created_at')

        serializer = ImageLibraryListSerializer(images, many=True)
        return Response(serializer.data)


class ImageDetailView(APIView):
    """
    Get image details.
    GET /api/media/images/<image_id>/
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, image_id):
        """Get detailed information about a specific image."""
        image = get_object_or_404(
            ImageLibrary.objects.select_related('uploaded_by'),
            id=image_id
        )
        serializer = ImageLibraryReadSerializer(image)
        return Response(serializer.data)


class ImageUpdateView(APIView):
    """
    Update image metadata.
    PATCH /api/media/images/<image_id>/update/

    Supports partial updates with field-level granularity.
    Updates metadata only, not image file.

    Modifiable fields:
    - title: Image title
    - alt_text: Alternative text for accessibility
    - category: Image category
    - is_active: Whether image is active
    """
    permission_classes = [IsAuthenticated]

    def patch(self, request, image_id):
        """Update specific metadata fields of an image."""
        image = get_object_or_404(ImageLibrary, id=image_id)

        serializer = ImageLibraryUpdateSerializer(
            image,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()
            logger.info(f"Image {image_id} metadata updated by {request.user}")

            # Return full image data
            response_serializer = ImageLibraryReadSerializer(image)
            return Response(response_serializer.data)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ImageDeleteView(APIView):
    """
    Delete an image.
    DELETE /api/media/images/<image_id>/

    Deletes both the database record and the file from Azure Blob Storage.
    """
    permission_classes = [IsAuthenticated]

    def delete(self, request, image_id):
        """Delete an image and its file from storage."""
        image = get_object_or_404(ImageLibrary, id=image_id)

        # Extract filename from blob_url for deletion
        file_name = image.file_name
        container_name = image.container_name

        # Delete from database first
        image_info = f"{image.title} ({image_id})"
        image.delete()

        # Try to delete from Azure (non-blocking)
        try:
            azure_storage.delete_file(file_name, container_name)
        except Exception as e:
            logger.warning(f"Failed to delete file from Azure: {str(e)}")

        logger.info(f"Image deleted by {request.user}: {image_info}")

        return Response(
            {'message': 'Image deleted successfully'},
            status=status.HTTP_204_NO_CONTENT
        )
