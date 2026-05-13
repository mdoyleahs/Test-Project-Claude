/**
 * Mock Media Repository
 * For development and testing
 */

import type { IMediaRepository } from './repo.interface';
import type {
  ImageUploadDTO,
  ImageUpdateDTO,
  ImageFilters,
  ImageListResponse,
  ImageResponse,
  DocumentUploadDTO,
  DocumentUpdateDTO,
  DocumentFilters,
  DocumentListResponse,
  DocumentResponse
} from '../types';

export class MockMediaRepository implements IMediaRepository {
  async listImages(filters?: ImageFilters): Promise<ImageListResponse> {
    return {
      data: [],
      success: true
    };
  }

  async getImage(id: string): Promise<ImageResponse> {
    throw new Error('Not implemented');
  }

  async uploadImage(data: ImageUploadDTO): Promise<ImageResponse> {
    throw new Error('Not implemented');
  }

  async updateImage(data: ImageUpdateDTO): Promise<ImageResponse> {
    throw new Error('Not implemented');
  }

  async deleteImage(id: string): Promise<{ success: boolean; message?: string }> {
    return { success: true, message: 'Mock delete successful' };
  }

  async listDocuments(filters?: DocumentFilters): Promise<DocumentListResponse> {
    return {
      data: [],
      success: true
    };
  }

  async getDocument(id: string): Promise<DocumentResponse> {
    throw new Error('Not implemented');
  }

  async uploadDocument(data: DocumentUploadDTO): Promise<DocumentResponse> {
    throw new Error('Not implemented');
  }

  async updateDocument(data: DocumentUpdateDTO): Promise<DocumentResponse> {
    throw new Error('Not implemented');
  }

  async deleteDocument(id: string): Promise<{ success: boolean; message?: string }> {
    return { success: true, message: 'Mock delete successful' };
  }
}
