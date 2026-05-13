/**
 * Django Pantry Repository
 * Implementation for Django REST API data operations
 */

import { PantryRepository } from './repo.interface';
import {
  PantryService,
  PantryRegistration,
  PantryServiceFilter,
  PantryRegistrationRequest
} from '../types';
import { getAuthHeaders, apiUrl } from '@/shared/utils/apiConfig';

export class DjangoPantryRepository implements PantryRepository {
  private apiUrl = apiUrl;
  // Pantry services operations
  async listServices(filter?: PantryServiceFilter): Promise<PantryService[]> {
    try {
      const params = filter ? new URLSearchParams(filter as any).toString() : '';
      const url = params ? `${this.apiUrl}/api/pantry/services/?${params}` : `${this.apiUrl}/api/pantry/services/`;

      const response = await fetch(url, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch pantry services: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching pantry services:', error);
      throw error;
    }
  }

  async getService(id: string): Promise<PantryService | null> {
    try {
      const response = await fetch(`${this.apiUrl}/api/pantry/services/${id}/`, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (response.status === 404) {
        return null;
      }

      if (!response.ok) {
        throw new Error(`Failed to fetch pantry service: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching pantry service:', error);
      throw error;
    }
  }

  // Pantry registration operations
  async listRegistrations(userId?: string): Promise<PantryRegistration[]> {
    try {
      const params = userId ? new URLSearchParams({ user_id: userId }).toString() : '';
      const url = params ? `${this.apiUrl}/api/pantry/registrations/?${params}` : `${this.apiUrl}/api/pantry/registrations/`;

      const response = await fetch(url, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch pantry registrations: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching pantry registrations:', error);
      throw error;
    }
  }

  async getRegistration(id: string): Promise<PantryRegistration | null> {
    try {
      const response = await fetch(`${this.apiUrl}/api/pantry/registrations/${id}/`, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (response.status === 404) {
        return null;
      }

      if (!response.ok) {
        throw new Error(`Failed to fetch pantry registration: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching pantry registration:', error);
      throw error;
    }
  }

  async registerForService(request: PantryRegistrationRequest): Promise<PantryRegistration> {
    try {
      const response = await fetch(`${this.apiUrl}/api/pantry/registrations/`, {
        method: 'POST',
        headers: await getAuthHeaders(),
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        throw new Error(`Failed to register for pantry service: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error registering for pantry service:', error);
      throw error;
    }
  }

  async updateRegistration(id: string, data: Partial<PantryRegistration>): Promise<PantryRegistration> {
    try {
      const response = await fetch(`${this.apiUrl}/api/pantry/registrations/${id}/`, {
        method: 'PATCH',
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error(`Failed to update pantry registration: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error updating pantry registration:', error);
      throw error;
    }
  }

  async cancelRegistration(id: string): Promise<void> {
    try {
      const response = await fetch(`${this.apiUrl}/api/pantry/registrations/${id}/`, {
        method: 'DELETE',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to cancel pantry registration: ${response.statusText}`);
      }
    } catch (error) {
      console.error('Error cancelling pantry registration:', error);
      throw error;
    }
  }
}