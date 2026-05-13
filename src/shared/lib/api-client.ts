/**
 * API Client for Django Backend
 * Handles all API communication with the Django REST API using JWT authentication
 */

import { tokenManager } from '@/shared/utils/tokenManager';
import { getAuthHeaders, apiUrl } from '@/shared/utils/apiConfig';

// API Configuration
const API_BASE_URL = apiUrl;

/**
 * Authentication API
 */
export const authAPI = {
  login: async (username: string, password: string) => {
    try {
      // Backend expects 'email' field, not 'username'
      const response = await fetch(`${API_BASE_URL}/api/auth/login/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: username, password }),
      });

      if (!response.ok) {
        throw new Error(`Login failed: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  },

  register: async (data: {
    email: string;
    password: string;
    password_confirm?: string;
    first_name?: string;
    last_name?: string;
  }) => {
    try {
      // Add password_confirm if not provided (assume it matches password)
      const requestData = {
        ...data,
        password_confirm: data.password_confirm || data.password
      };
      const response = await fetch(`${API_BASE_URL}/api/auth/register/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      if (!response.ok) {
        throw new Error(`Registration failed: ${response.statusText}`);
      }

      const responseData = await response.json();

      // Store JWT tokens in localStorage (JWT authentication exclusively)
      if (responseData.access) {
        localStorage.setItem('access_token', responseData.access);
      }
      if (responseData.refresh) {
        localStorage.setItem('refresh_token', responseData.refresh);
      }

      return responseData;
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  },

  logout: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/logout/`, {
        method: 'POST',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Logout failed: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Logout error:', error);
      throw error;
    }
  },

  getCurrentUser: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/user/`, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to get user: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Get user error:', error);
      throw error;
    }
  },

  checkAuth: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/check/`, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Auth check failed: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Auth check error:', error);
      throw error;
    }
  },

  checkProfileCompletion: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/profile-completion/`, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Profile completion check failed: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Profile completion check error:', error);
      throw error;
    }
  },

  markProfileComplete: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/profile-completion/`, {
        method: 'POST',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Mark profile complete failed: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Mark profile complete error:', error);
      throw error;
    }
  },

  updateProfile: async (data: any) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/profile/update/`, {
        method: 'PATCH',
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error(`Profile update failed: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Profile update error:', error);
      throw error;
    }
  },

  changePassword: async (oldPassword: string, newPassword: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/change-password/`, {
        method: 'POST',
        headers: await getAuthHeaders(),
        body: JSON.stringify({
          old_password: oldPassword,
          new_password: newPassword,
        }),
      });

      if (!response.ok) {
        throw new Error(`Password change failed: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Password change error:', error);
      throw error;
    }
  },
};







/**
 * Contact API
 */
export const contactAPI = {
  submit: async (data: {
    firstName: string;
    lastName: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    zip: string;
    country: string;
    preferredContactMethod: 'phone' | 'email' | 'text';
    email: string;
    phone?: string;
    bestTimeToContact: string;
    message: string;
    consentToContact: boolean;
  }) => {
    try {
      // Transform to snake_case to match Django backend schema
      const requestData = {
        first_name: data.firstName,
        last_name: data.lastName,
        street: data.addressLine1,
        line_2: data.addressLine2 || '',
        city: data.city,
        state: data.state,
        zip: data.zip,
        country: data.country,
        address_type: 'persons_address', // Required by backend - default for contact form
        preferred_contact_method: data.preferredContactMethod,
        email: data.email,
        phone: data.phone || '',
        best_time_to_contact: data.bestTimeToContact,
        message: data.message,
        consent_given: data.consentToContact,
      };

      const response = await fetch(`${API_BASE_URL}/api/contact/submit/`, {
        method: 'POST',
        headers: await getAuthHeaders(),
        body: JSON.stringify(requestData),
      });

      if (!response.ok) {
        throw new Error(`Contact submission failed: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Contact submission error:', error);
      throw error;
    }
  },
};

