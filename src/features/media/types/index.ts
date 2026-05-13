/**
 * Media Domain Types
 * Types for images and documents in Azure Blob Storage
 */

// Image Library Types
export interface ImageAsset {
  id: string;
  title: string;
  fileName: string;
  fileSize: number;
  fileSizeMb: number;
  mimeType: string;
  altText: string | null;
  blobUrl: string;
  containerName: string;
  category: 'volunteer_opportunity' | 'event' | 'campaign' | 'partner' | 'general' | null;
  isActive: boolean;
  uploadedBy: string;
  uploaderName: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ImageUploadDTO {
  file: File;
  title: string;
  altText?: string;
  category?: 'volunteer_opportunity' | 'event' | 'campaign' | 'partner' | 'general';
  isActive?: boolean;
  containerName?: string;
}

export interface ImageUpdateDTO {
  id: string;
  title?: string;
  altText?: string;
  category?: 'volunteer_opportunity' | 'event' | 'campaign' | 'partner' | 'general';
  isActive?: boolean;
}

// Document Types
export interface Document {
  id: string;
  entityType: string;
  entityId: string;
  documentType: string;
  fileName: string;
  fileSize: number;
  fileSizeMb: number;
  mimeType: string;
  blobUrl: string;
  containerName: string;
  uploadedBy: string;
  uploaderName: string | null;
  createdAt: string;
}

export interface DocumentUploadDTO {
  file: File;
  entityType: string;
  entityId: string;
  documentType: string;
  containerName?: string;
}

export interface DocumentUpdateDTO {
  id: string;
  entityType?: string;
  entityId?: string;
  documentType?: string;
}

// Filter Types
export interface ImageFilters {
  category?: 'volunteer_opportunity' | 'event' | 'campaign' | 'partner' | 'general';
  isActive?: boolean;
}

export interface DocumentFilters {
  entityType?: string;
  entityId?: string;
  documentType?: string;
}

// Response Types
export interface ImageListResponse {
  data: ImageAsset[];
  success: boolean;
}

export interface ImageResponse {
  data: ImageAsset;
  success: boolean;
}

export interface DocumentListResponse {
  data: Document[];
  success: boolean;
}

export interface DocumentResponse {
  data: Document;
  success: boolean;
}
