export type DataSource = 'mock' | 'api';

export function getDataSource(): DataSource {
  return import.meta.env.VITE_USE_MOCK === 'true' ? 'mock' : 'api';
}

export const DATA_SOURCE = getDataSource();

export interface ServiceResponse<T = any> {
  data?: T;
  error?: string;
  success: boolean;
}

export interface PaginationOptions {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export function handleServiceError(error: any): string {
  if (typeof error === 'string') return error;
  if (error?.message) return error.message;
  return 'An unexpected error occurred';
}