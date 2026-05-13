/**
 * Media Repository Interface
 * Defines the contract for media operations
 */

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

export interface IMediaRepository {
  // Image operations
  listImages(filters?: ImageFilters): Promise<ImageListResponse>;
  getImage(id: string): Promise<ImageResponse>;
  uploadImage(data: ImageUploadDTO): Promise<ImageResponse>;
  updateImage(data: ImageUpdateDTO): Promise<ImageResponse>;
  deleteImage(id: string): Promise<{ success: boolean; message?: string }>;

  // Document operations
  listDocuments(filters?: DocumentFilters): Promise<DocumentListResponse>;
  getDocument(id: string): Promise<DocumentResponse>;
  uploadDocument(data: DocumentUploadDTO): Promise<DocumentResponse>;
  updateDocument(data: DocumentUpdateDTO): Promise<DocumentResponse>;
  deleteDocument(id: string): Promise<{ success: boolean; message?: string }>;
}
