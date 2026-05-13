"""
Azure Blob Storage utilities for file uploads and management.
"""

from azure.storage.blob import BlobServiceClient, generate_blob_sas, BlobSasPermissions
from django.conf import settings
from datetime import datetime, timedelta
import uuid
import os


class AzureStorage:
    """Handle Azure Blob Storage operations."""

    def __init__(self):
        self.blob_service_client = BlobServiceClient.from_connection_string(
            settings.AZURE_STORAGE_CONNECTION_STRING
        )
        self.private_container = settings.AZURE_CONTAINER_PRIVATE
        self.public_container = settings.AZURE_CONTAINER_PUBLIC

    def upload_file(self, file, container_name=None, file_name=None, is_public=False):
        """
        Upload a file to Azure Blob Storage.

        Args:
            file: File object to upload
            container_name: Override container name
            file_name: Custom file name (if not provided, generates unique name)
            is_public: Whether to upload to public container

        Returns:
            dict: File information including relative blob path (not full URL)
        """
        if container_name is None:
            container_name = self.public_container if is_public else self.private_container

        if file_name is None:
            ext = os.path.splitext(file.name)[1]
            file_name = f"{uuid.uuid4()}{ext}"

        try:
            blob_client = self.blob_service_client.get_blob_client(
                container=container_name,
                blob=file_name
            )

            blob_client.upload_blob(file, overwrite=True)

            # Return relative blob path instead of full URL
            # Format: container_name/blob_name
            blob_path = f"{container_name}/{file_name}"

            return {
                'success': True,
                'file_name': file_name,
                'blob_path': blob_path,
                'container': container_name
            }
        except Exception as e:
            return {
                'success': False,
                'error': str(e)
            }

    def delete_file(self, file_name, container_name=None):
        """Delete a file from Azure Blob Storage."""
        if container_name is None:
            container_name = self.private_container

        try:
            blob_client = self.blob_service_client.get_blob_client(
                container=container_name,
                blob=file_name
            )
            blob_client.delete_blob()
            return {'success': True}
        except Exception as e:
            return {'success': False, 'error': str(e)}

    def generate_sas_url(self, container_name, blob_name, expiry_hours=24):
        """Generate a SAS URL for accessing a private blob."""
        sas_token = generate_blob_sas(
            account_name=settings.AZURE_ACCOUNT_NAME,
            container_name=container_name,
            blob_name=blob_name,
            account_key=settings.AZURE_ACCOUNT_KEY,
            permission=BlobSasPermissions(read=True),
            expiry=datetime.utcnow() + timedelta(hours=expiry_hours)
        )

        blob_url = f"https://{settings.AZURE_ACCOUNT_NAME}.blob.core.windows.net/{container_name}/{blob_name}?{sas_token}"
        return blob_url

    def list_files(self, container_name=None, prefix=None):
        """List files in a container."""
        if container_name is None:
            container_name = self.private_container

        container_client = self.blob_service_client.get_container_client(container_name)

        files = []
        for blob in container_client.list_blobs(name_starts_with=prefix):
            files.append({
                'name': blob.name,
                'size': blob.size,
                'last_modified': blob.last_modified,
                'url': self.generate_sas_url(container_name, blob.name)
                if container_name == self.private_container
                else f"https://{settings.AZURE_ACCOUNT_NAME}.blob.core.windows.net/{container_name}/{blob.name}"
            })

        return files

    @staticmethod
    def get_blob_url(blob_path, is_public=True):
        """
        Construct full blob URL from relative path.

        Args:
            blob_path: Relative path like "website-assets/image.jpg"
            is_public: Whether this is a public blob or requires SAS token

        Returns:
            Full URL to access the blob
        """
        # Check if running in Docker (Azurite)
        if hasattr(settings, 'DEBUG') and settings.DEBUG:
            # Development: Use Azurite
            return f"http://localhost:10000/devstoreaccount1/{blob_path}"
        else:
            # Production: Use Azure Blob Storage
            account_name = getattr(settings, 'AZURE_STORAGE_ACCOUNT_NAME', 'devstoreaccount1')
            return f"https://{account_name}.blob.core.windows.net/{blob_path}"


# Global instance
azure_storage = AzureStorage()