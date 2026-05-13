/**
 * Media types for image library and documents
 * Matches backend: /backend/apps/media/
 */

export interface ImageLibrary {
  id: string;
  title: string;
  file_name: string;
  file_size: number;
  file_size_mb: number;
  blob_url: string; // Full URL constructed by backend
  alt_text: string | null;
  category: 'volunteer_opportunity' | 'event' | 'campaign' | 'partner' | 'general' | null;
  is_active: boolean;
  created_at: string;
}

export interface ImageUpload {
  file: File;
  title: string;
  alt_text?: string;
  category?: 'volunteer_opportunity' | 'event' | 'campaign' | 'partner' | 'general';
  is_active?: boolean;
  container_name?: string;
}
