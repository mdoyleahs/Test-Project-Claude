/**
 * API Configuration and Authentication Headers
 * Provides centralized configuration for API calls with JWT authentication
 */

import { tokenManager } from './tokenManager';

export const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';

/**
 * Get authentication headers for API requests
 * Automatically refreshes token if expired
 */
export async function getAuthHeaders(): Promise<HeadersInit> {
  const token = tokenManager.getAccessToken();

  // Check if token is expired and refresh if needed
  if (token && tokenManager.isTokenExpired(token)) {
    const newToken = await tokenManager.refreshAccessToken();
    if (!newToken) {
      // Redirect to login if refresh fails
      window.location.href = '/login';
      throw new Error('Authentication required');
    }
  }

  const currentToken = tokenManager.getAccessToken();

  return {
    'Content-Type': 'application/json',
    ...(currentToken && { 'Authorization': `Bearer ${currentToken}` }),
  };
}

/**
 * Get authentication headers for file uploads (FormData)
 * Does NOT include Content-Type header (browser sets it automatically with boundary)
 * Automatically refreshes token if expired
 */
export async function getAuthHeadersForUpload(): Promise<HeadersInit> {
  const token = tokenManager.getAccessToken();

  // Check if token is expired and refresh if needed
  if (token && tokenManager.isTokenExpired(token)) {
    const newToken = await tokenManager.refreshAccessToken();
    if (!newToken) {
      // Redirect to login if refresh fails
      window.location.href = '/login';
      throw new Error('Authentication required');
    }
  }

  const currentToken = tokenManager.getAccessToken();

  return {
    // Note: Content-Type is NOT set here - browser will set it to multipart/form-data with boundary
    ...(currentToken && { 'Authorization': `Bearer ${currentToken}` }),
  };
}

/**
 * Make an authenticated API request
 * Handles token refresh and common error cases
 */
export async function apiRequest<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${apiUrl}${endpoint}`;
  const headers = await getAuthHeaders();

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...headers,
        ...options.headers,
      },
    });

    // Handle 401 Unauthorized - try to refresh token
    if (response.status === 401) {
      const newToken = await tokenManager.refreshAccessToken();
      if (newToken) {
        // Retry request with new token
        const retryHeaders = await getAuthHeaders();
        const retryResponse = await fetch(url, {
          ...options,
          headers: {
            ...retryHeaders,
            ...options.headers,
          },
        });

        if (!retryResponse.ok) {
          throw new Error(`API request failed: ${retryResponse.statusText}`);
        }

        return await retryResponse.json();
      } else {
        // Refresh failed, redirect to login
        tokenManager.clearTokens();
        window.location.href = '/login';
        throw new Error('Authentication expired');
      }
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || errorData.message || response.statusText);
    }

    // Handle empty responses
    const text = await response.text();
    return text ? JSON.parse(text) : null;
  } catch (error) {
    console.error('API request error:', error);
    throw error;
  }
}

/**
 * API methods for common operations
 */
export const api = {
  get: <T = any>(endpoint: string) => apiRequest<T>(endpoint, { method: 'GET' }),

  post: <T = any>(endpoint: string, data?: any) =>
    apiRequest<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    }),

  put: <T = any>(endpoint: string, data?: any) =>
    apiRequest<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    }),

  patch: <T = any>(endpoint: string, data?: any) =>
    apiRequest<T>(endpoint, {
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    }),

  delete: <T = any>(endpoint: string) => apiRequest<T>(endpoint, { method: 'DELETE' }),
};