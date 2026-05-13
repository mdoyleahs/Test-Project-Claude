/**
 * Django Media Repository
 * Implementation for Django REST API media operations
 */

import type { IMediaRepository } from './repo.interface';
import type {
  ImageAsset,
  ImageUploadDTO,
  ImageUpdateDTO,
  ImageFilters,
  ImageListResponse,
  ImageResponse,
  Document,
  DocumentUploadDTO,
  DocumentUpdateDTO,
  DocumentFilters,
  DocumentListResponse,
  DocumentResponse
} from '../types';
import { getAuthHeaders, apiUrl } from '@/shared/utils/apiConfig';

export class DjangoMediaRepository implements IMediaRepository {
  private apiUrl = apiUrl;

  // ============================================================================
  // IMAGE OPERATIONS
  // ============================================================================

  async listImages(filters?: ImageFilters): Promise<ImageListResponse> {
    try {
      const params = new URLSearchParams();
      if (filters?.category) params.append('category', filters.category);
      if (filters?.isActive !== undefined) params.append('is_active', String(filters.isActive));

      const url = `${this.apiUrl}/api/media/images/${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await fetch(url, {
        method: 'GET',
        headers: await getAuthHeaders()
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch images: ${response.statusText}`);
      }

      const data = await response.json();

      return {
        data: Array.isArray(data) ? data.map(this.mapToImageAsset) : [],
        success: true
      };
    } catch (error) {
      console.error('Error fetching images:', error);
      throw error;
    }
  }

  async getImage(id: string): Promise<ImageResponse> {
    try {
      const response = await fetch(`${this.apiUrl}/api/media/images/${id}/`, {
        method: 'GET',
        headers: await getAuthHeaders()
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch image: ${response.statusText}`);
      }

      const data = await response.json();

      return {
        data: this.mapToImageAsset(data),
        success: true
      };
    } catch (error) {
      console.error('Error fetching image:', error);
      throw error;
    }
  }

  async uploadImage(data: ImageUploadDTO): Promise<ImageResponse> {
    try {
      const formData = new FormData();
      formData.append('file', data.file);
      formData.append('title', data.title);
      if (data.altText) formData.append('alt_text', data.altText);
      if (data.category) formData.append('category', data.category);
      if (data.isActive !== undefined) formData.append('is_active', String(data.isActive));
      if (data.containerName) formData.append('container_name', data.containerName);

      const headers = await getAuthHeaders();
      delete headers['Content-Type']; // Let browser set multipart boundary

      const response = await fetch(`${this.apiUrl}/api/media/images/upload/`, {
        method: 'POST',
        headers,
        body: formData
      });

      if (!response.ok) {
        throw new Error(`Failed to upload image: ${response.statusText}`);
      }

      const responseData = await response.json();

      return {
        data: this.mapToImageAsset(responseData),
        success: true
      };
    } catch (error) {
      console.error('Error uploading image:', error);
      throw error;
    }
  }

  async updateImage(data: ImageUpdateDTO): Promise<ImageResponse> {
    try {
      const { id, ...updateData } = data;

      const response = await fetch(`${this.apiUrl}/api/media/images/${id}/update/`, {
        method: 'PATCH',
        headers: await getAuthHeaders(),
        body: JSON.stringify(updateData)
      });

      if (!response.ok) {
        throw new Error(`Failed to update image: ${response.statusText}`);
      }

      const responseData = await response.json();

      return {
        data: this.mapToImageAsset(responseData),
        success: true
      };
    } catch (error) {
      console.error('Error updating image:', error);
      throw error;
    }
  }

  async deleteImage(id: string): Promise<{ success: boolean; message?: string }> {
    try {
      const response = await fetch(`${this.apiUrl}/api/media/images/${id}/delete/`, {
        method: 'DELETE',
        headers: await getAuthHeaders()
      });

      if (!response.ok) {
        throw new Error(`Failed to delete image: ${response.statusText}`);
      }

      const data = await response.json();

      return {
        success: true,
        message: data.message || 'Image deleted successfully'
      };
    } catch (error) {
      console.error('Error deleting image:', error);
      throw error;
    }
  }

  // ============================================================================
  // DOCUMENT OPERATIONS
  // ============================================================================

  async listDocuments(filters?: DocumentFilters): Promise<DocumentListResponse> {
    try {
      const params = new URLSearchParams();
      if (filters?.entityType) params.append('entity_type', filters.entityType);
      if (filters?.entityId) params.append('entity_id', filters.entityId);
      if (filters?.documentType) params.append('document_type', filters.documentType);

      const url = `${this.apiUrl}/api/media/documents/${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await fetch(url, {
        method: 'GET',
        headers: await getAuthHeaders()
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch documents: ${response.statusText}`);
      }

      const data = await response.json();

      return {
        data: Array.isArray(data) ? data.map(this.mapToDocument) : [],
        success: true
      };
    } catch (error) {
      console.error('Error fetching documents:', error);
      throw error;
    }
  }

  async getDocument(id: string): Promise<DocumentResponse> {
    try {
      const response = await fetch(`${this.apiUrl}/api/media/documents/${id}/`, {
        method: 'GET',
        headers: await getAuthHeaders()
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch document: ${response.statusText}`);
      }

      const data = await response.json();

      return {
        data: this.mapToDocument(data),
        success: true
      };
    } catch (error) {
      console.error('Error fetching document:', error);
      throw error;
    }
  }

  async uploadDocument(data: DocumentUploadDTO): Promise<DocumentResponse> {
    try {
      const formData = new FormData();
      formData.append('file', data.file);
      formData.append('entity_type', data.entityType);
      formData.append('entity_id', data.entityId);
      formData.append('document_type', data.documentType);
      if (data.containerName) formData.append('container_name', data.containerName);

      const headers = await getAuthHeaders();
      delete headers['Content-Type']; // Let browser set multipart boundary

      const response = await fetch(`${this.apiUrl}/api/media/upload/`, {
        method: 'POST',
        headers,
        body: formData
      });

      if (!response.ok) {
        throw new Error(`Failed to upload document: ${response.statusText}`);
      }

      const responseData = await response.json();

      return {
        data: this.mapToDocument(responseData),
        success: true
      };
    } catch (error) {
      console.error('Error uploading document:', error);
      throw error;
    }
  }

  async updateDocument(data: DocumentUpdateDTO): Promise<DocumentResponse> {
    try {
      const { id, ...updateData } = data;

      const response = await fetch(`${this.apiUrl}/api/media/documents/${id}/update/`, {
        method: 'PATCH',
        headers: await getAuthHeaders(),
        body: JSON.stringify(updateData)
      });

      if (!response.ok) {
        throw new Error(`Failed to update document: ${response.statusText}`);
      }

      const responseData = await response.json();

      return {
        data: this.mapToDocument(responseData),
        success: true
      };
    } catch (error) {
      console.error('Error updating document:', error);
      throw error;
    }
  }

  async deleteDocument(id: string): Promise<{ success: boolean; message?: string }> {
    try {
      const response = await fetch(`${this.apiUrl}/api/media/documents/${id}/delete/`, {
        method: 'DELETE',
        headers: await getAuthHeaders()
      });

      if (!response.ok) {
        throw new Error(`Failed to delete document: ${response.statusText}`);
      }

      const data = await response.json();

      return {
        success: true,
        message: data.message || 'Document deleted successfully'
      };
    } catch (error) {
      console.error('Error deleting document:', error);
      throw error;
    }
  }

  // ============================================================================
  // HELPER METHODS
  // ============================================================================

  private mapToImageAsset(data: any): ImageAsset {
    return {
      id: data.id,
      title: data.title,
      fileName: data.file_name,
      fileSize: data.file_size,
      fileSizeMb: data.file_size_mb,
      mimeType: data.mime_type,
      altText: data.alt_text,
      blobUrl: data.blob_url,
      containerName: data.container_name,
      category: data.category,
      isActive: data.is_active,
      uploadedBy: data.uploaded_by,
      uploaderName: data.uploader_name,
      createdAt: data.created_at,
      updatedAt: data.updated_at
    };
  }

  private mapToDocument(data: any): Document {
    return {
      id: data.id,
      entityType: data.entity_type,
      entityId: data.entity_id,
      documentType: data.document_type,
      fileName: data.file_name,
      fileSize: data.file_size,
      fileSizeMb: data.file_size_mb,
      mimeType: data.mime_type,
      blobUrl: data.blob_url,
      containerName: data.container_name,
      uploadedBy: data.uploaded_by,
      uploaderName: data.uploader_name,
      createdAt: data.created_at
    };
  }
}
