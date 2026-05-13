import { IAuthRepository } from './repo.interface';
import { AuthUser, LoginCredentials, RegisterData, Profile } from '../types';
import { getAuthHeaders, apiUrl } from '@/shared/utils/apiConfig';

/**
 * Django Auth Repository Implementation
 * Connects to Django REST API for authentication
 */
export class DjangoAuthRepository implements IAuthRepository {
  private apiUrl = apiUrl;

  async login(credentials: LoginCredentials) {
    try {
      const response = await fetch(`${this.apiUrl}/api/auth/login/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(credentials)
      });

      if (!response.ok) {
        throw new Error('Invalid credentials');
      }

      const data = await response.json();

      // Store tokens
      localStorage.setItem('access_token', data.access);
      localStorage.setItem('refresh_token', data.refresh);

      return data;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  async logout() {
    try {
      const response = await fetch(`${this.apiUrl}/api/auth/logout/`, {
        method: 'POST',
        headers: await getAuthHeaders()
      });

      if (!response.ok) {
        console.error('Logout failed on server');
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Always clear tokens locally
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
    }
  }

  async register(data: RegisterData) {
    try {
      const response = await fetch(`${this.apiUrl}/api/auth/register/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Registration failed');
      }

      const result = await response.json();

      // Store tokens
      localStorage.setItem('access_token', result.access);
      localStorage.setItem('refresh_token', result.refresh);

      return result;
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  }

  async refreshToken(refreshToken: string) {
    try {
      const response = await fetch(`${this.apiUrl}/api/auth/token/refresh/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ refresh: refreshToken })
      });

      if (!response.ok) {
        throw new Error('Token refresh failed');
      }

      const data = await response.json();

      // Update tokens
      localStorage.setItem('access_token', data.access);
      if (data.refresh) {
        localStorage.setItem('refresh_token', data.refresh);
      }

      return data;
    } catch (error) {
      console.error('Token refresh error:', error);
      throw error;
    }
  }

  async getCurrentUser() {
    try {
      const response = await fetch(`${this.apiUrl}/api/auth/user/`, {
        method: 'GET',
        headers: await getAuthHeaders()
      });

      if (!response.ok) {
        return null;
      }

      return await response.json();
    } catch (error) {
      console.error('Get current user error:', error);
      return null;
    }
  }

  async getUserProfile(userId: string) {
    try {
      const response = await fetch(`${this.apiUrl}/api/profiles/${userId}/`, {
        method: 'GET',
        headers: await getAuthHeaders()
      });

      if (!response.ok) {
        return null;
      }

      return await response.json();
    } catch (error) {
      console.error('Get user profile error:', error);
      return null;
    }
  }

  async updateProfile(userId: string, data: Partial<Profile>) {
    try {
      const response = await fetch(`${this.apiUrl}/api/profiles/${userId}/`, {
        method: 'PATCH',
        headers: await getAuthHeaders(),
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        throw new Error('Profile update failed');
      }

      return await response.json();
    } catch (error) {
      console.error('Update profile error:', error);
      throw error;
    }
  }

  async completeProfile(data: Partial<Profile>) {
    try {
      const response = await fetch(`${this.apiUrl}/api/auth/complete-profile/`, {
        method: 'POST',
        headers: await getAuthHeaders(),
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        throw new Error('Profile completion failed');
      }

      return await response.json();
    } catch (error) {
      console.error('Complete profile error:', error);
      throw error;
    }
  }

  async resetPassword(email: string) {
    try {
      const response = await fetch(`${this.apiUrl}/api/auth/password-reset/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email })
      });

      if (!response.ok) {
        throw new Error('Password reset request failed');
      }
    } catch (error) {
      console.error('Reset password error:', error);
      throw error;
    }
  }

  async updatePassword(oldPassword: string, newPassword: string) {
    try {
      const response = await fetch(`${this.apiUrl}/api/auth/password-change/`, {
        method: 'POST',
        headers: await getAuthHeaders(),
        body: JSON.stringify({
          old_password: oldPassword,
          new_password: newPassword
        })
      });

      if (!response.ok) {
        throw new Error('Password update failed');
      }
    } catch (error) {
      console.error('Update password error:', error);
      throw error;
    }
  }

  async confirmEmail(token: string) {
    try {
      const response = await fetch(`${this.apiUrl}/api/auth/email-confirm/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ token })
      });

      if (!response.ok) {
        throw new Error('Email confirmation failed');
      }
    } catch (error) {
      console.error('Confirm email error:', error);
      throw error;
    }
  }

  async getUserRoles(userId: string) {
    try {
      const response = await fetch(`${this.apiUrl}/api/auth/users/${userId}/roles/`, {
        method: 'GET',
        headers: await getAuthHeaders()
      });

      if (!response.ok) {
        return [];
      }

      const data = await response.json();
      return data.roles || [];
    } catch (error) {
      console.error('Get user roles error:', error);
      return [];
    }
  }

  async hasPermission(permission: string) {
    try {
      const response = await fetch(`${this.apiUrl}/api/auth/permissions/check/`, {
        method: 'POST',
        headers: await getAuthHeaders(),
        body: JSON.stringify({ permission })
      });

      if (!response.ok) {
        return false;
      }

      const data = await response.json();
      return data.has_permission || false;
    } catch (error) {
      console.error('Check permission error:', error);
      return false;
    }
  }
}