/**
 * Django User Repository Implementation
 * Connects to backend User Management API
 * Uses exact endpoints from /backend/apps/users/API_DOCUMENTATION.md
 *
 * IMPORTANT: Uses fetch + getAuthHeaders pattern (NOT axios or authAPI)
 */

import { UserRepository } from './repo.interface';
import {
  User,
  UserListItem,
  CreateUserDTO,
  UpdateUserDTO,
  UserFilters,
  Role,
  UserRole,
  CreateUserRoleDTO,
  UpdateUserRoleDTO,
  UserEmergencyContact,
  CommunicationPreference,
  UpdateCommunicationPreferencesDTO,
  UpdateProfileDTO,
  UpdatePersonDTO
} from '../types';
import { getAuthHeaders, apiUrl } from '@/shared/utils/apiConfig';

class DjangoUserRepository implements UserRepository {
  private apiUrl = apiUrl;

  // ============================================================================
  // User Endpoints
  // ============================================================================

  async getAll(filters?: UserFilters): Promise<UserListItem[]> {
    try {
      const params = new URLSearchParams();
      if (filters) {
        if (filters.is_active !== undefined) params.append('is_active', filters.is_active.toString());
        if (filters.is_staff !== undefined) params.append('is_staff', filters.is_staff.toString());
        if (filters.is_deleted !== undefined) params.append('is_deleted', filters.is_deleted.toString());
        if (filters.search) params.append('search', filters.search);
      }

      const url = `${this.apiUrl}/api/users/users/${params.toString() ? '?' + params.toString() : ''}`;
      const response = await fetch(url, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch users: ${response.statusText}`);
      }

      const data = await response.json();
      // Handle both array and paginated responses
      const users = Array.isArray(data) ? data : data.results || [];
      return users;
    } catch (error) {
      console.error('Error fetching users:', error);
      throw error;
    }
  }

  async getCurrentUser(): Promise<User> {
    try {
      const response = await fetch(`${this.apiUrl}/api/users/users/me/`, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch current user: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching current user:', error);
      throw error;
    }
  }

  async getById(id: string): Promise<User> {
    try {
      const response = await fetch(`${this.apiUrl}/api/users/users/${id}/`, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch user: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching user:', error);
      throw error;
    }
  }

  async create(data: CreateUserDTO): Promise<User> {
    try {
      const response = await fetch(`${this.apiUrl}/api/users/users/`, {
        method: 'POST',
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(JSON.stringify(errorData) || `Failed to create user: ${response.statusText}`);
      }

      const responseData = await response.json();
      return responseData;
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  async update(id: string, data: UpdateUserDTO): Promise<User> {
    try {
      // Remove the id from the payload (it's in the URL)
      const { id: _, ...updateData } = data;

      const response = await fetch(`${this.apiUrl}/api/users/users/${id}/update/`, {
        method: 'PATCH',
        headers: await getAuthHeaders(),
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(JSON.stringify(errorData) || `Failed to update user: ${response.statusText}`);
      }

      const responseData = await response.json();
      return responseData;
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  }

  async delete(id: string): Promise<void> {
    try {
      const response = await fetch(`${this.apiUrl}/api/users/users/${id}/`, {
        method: 'DELETE',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to delete user: ${response.statusText}`);
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      throw error;
    }
  }

  async softDelete(id: string, reason?: string): Promise<{ success: boolean; message: string; email: string }> {
    try {
      const response = await fetch(`${this.apiUrl}/api/auth/admin/soft-delete-account/${id}/`, {
        method: 'POST',
        headers: await getAuthHeaders(),
        body: JSON.stringify({
          reason: reason || undefined
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to soft delete user: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error soft deleting user:', error);
      throw error;
    }
  }

  async reactivate(id: string): Promise<{ success: boolean; message: string; email: string }> {
    try {
      const response = await fetch(`${this.apiUrl}/api/auth/admin/reactivate-account/${id}/`, {
        method: 'POST',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to reactivate user: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error reactivating user:', error);
      throw error;
    }
  }

  // ============================================================================
  // Profile Endpoints
  // ============================================================================

  async updateProfile(userId: string, data: UpdateProfileDTO): Promise<User> {
    try {
      const { id: _, ...updateData } = data;

      const response = await fetch(`${this.apiUrl}/api/users/users/${userId}/profile/update/`, {
        method: 'PATCH',
        headers: await getAuthHeaders(),
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(JSON.stringify(errorData) || `Failed to update profile: ${response.statusText}`);
      }

      // Return the full user with updated profile
      return this.getById(userId);
    } catch (error) {
      console.error('Error updating profile:', error);
      throw error;
    }
  }

  async updatePerson(userId: string, data: UpdatePersonDTO): Promise<User> {
    try {
      const { id: _, ...updateData } = data;

      const response = await fetch(`${this.apiUrl}/api/users/users/${userId}/person/update/`, {
        method: 'PATCH',
        headers: await getAuthHeaders(),
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(JSON.stringify(errorData) || `Failed to update person: ${response.statusText}`);
      }

      // Return the full user with updated person data
      return this.getById(userId);
    } catch (error) {
      console.error('Error updating person:', error);
      throw error;
    }
  }

  // ============================================================================
  // Communication Preferences Endpoints
  // ============================================================================

  async getPreferences(userId: string): Promise<CommunicationPreference> {
    try {
      const response = await fetch(`${this.apiUrl}/api/users/users/${userId}/preferences/`, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch preferences: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching preferences:', error);
      throw error;
    }
  }

  async updatePreferences(userId: string, data: UpdateCommunicationPreferencesDTO): Promise<CommunicationPreference> {
    try {
      const { id: _, ...updateData } = data;

      const response = await fetch(`${this.apiUrl}/api/users/users/${userId}/preferences/update/`, {
        method: 'PATCH',
        headers: await getAuthHeaders(),
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(JSON.stringify(errorData) || `Failed to update preferences: ${response.statusText}`);
      }

      const responseData = await response.json();
      return responseData;
    } catch (error) {
      console.error('Error updating preferences:', error);
      throw error;
    }
  }

  // ============================================================================
  // Role Endpoints
  // ============================================================================

  async getRoles(): Promise<Role[]> {
    try {
      const response = await fetch(`${this.apiUrl}/api/users/roles/`, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch roles: ${response.statusText}`);
      }

      const data = await response.json();
      const roles = Array.isArray(data) ? data : data.results || [];
      return roles;
    } catch (error) {
      console.error('Error fetching roles:', error);
      throw error;
    }
  }

  async getUserRoles(userId: string): Promise<UserRole[]> {
    try {
      const response = await fetch(`${this.apiUrl}/api/users/users/${userId}/roles/`, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch user roles: ${response.statusText}`);
      }

      const data = await response.json();
      const roles = Array.isArray(data) ? data : data.results || [];
      return roles;
    } catch (error) {
      console.error('Error fetching user roles:', error);
      throw error;
    }
  }

  async assignRole(userId: string, data: CreateUserRoleDTO): Promise<UserRole> {
    try {
      const response = await fetch(`${this.apiUrl}/api/users/users/${userId}/roles/`, {
        method: 'POST',
        headers: await getAuthHeaders(),
        body: JSON.stringify({
          role_id: data.role_id,
          is_active: data.is_active ?? true,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(JSON.stringify(errorData) || `Failed to assign role: ${response.statusText}`);
      }

      const responseData = await response.json();
      return responseData;
    } catch (error) {
      console.error('Error assigning role:', error);
      throw error;
    }
  }

  async updateUserRole(userId: string, roleId: string, data: UpdateUserRoleDTO): Promise<UserRole> {
    try {
      const { id: _, ...updateData } = data;

      const response = await fetch(`${this.apiUrl}/api/users/users/${userId}/roles/${roleId}/`, {
        method: 'PATCH',
        headers: await getAuthHeaders(),
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(JSON.stringify(errorData) || `Failed to update user role: ${response.statusText}`);
      }

      const responseData = await response.json();
      return responseData;
    } catch (error) {
      console.error('Error updating user role:', error);
      throw error;
    }
  }

  // ============================================================================
  // Emergency Contacts Endpoints
  // ============================================================================

  async getEmergencyContacts(userId: string): Promise<UserEmergencyContact[]> {
    try {
      const response = await fetch(`${this.apiUrl}/api/users/users/${userId}/emergency-contacts/`, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch emergency contacts: ${response.statusText}`);
      }

      const data = await response.json();
      const contacts = Array.isArray(data) ? data : data.results || [];
      return contacts;
    } catch (error) {
      console.error('Error fetching emergency contacts:', error);
      throw error;
    }
  }
}

export const djangoUserRepository = new DjangoUserRepository();
