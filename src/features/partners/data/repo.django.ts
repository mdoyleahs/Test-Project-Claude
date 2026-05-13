/**
 * Django Partners Repository
 * Implementation for Django REST API data operations
 */

import type { IPartnerRepository } from './repo.interface';
import type { Partner, PartnerFormData } from '../types';
import { RepositoryError } from './repo.interface';
import { getAuthHeaders, apiUrl } from '@/shared/utils/apiConfig';

export class DjangoPartnerRepository implements IPartnerRepository {
  private apiUrl = apiUrl;

  async list(): Promise<Partner[]> {
    try {
      const response = await fetch(`${this.apiUrl}/api/partners/`, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch partners: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching partners:', error);
      throw new RepositoryError('Failed to fetch partners', 'UNKNOWN', error);
    }
  }

  async get(id: string): Promise<Partner | null> {
    try {
      const response = await fetch(`${this.apiUrl}/api/partners/${id}/`, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (response.status === 404) {
        return null;
      }

      if (!response.ok) {
        throw new Error(`Failed to fetch partner: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching partner:', error);
      throw new RepositoryError('Failed to fetch partner', 'UNKNOWN', error);
    }
  }

  async create(data: PartnerFormData): Promise<Partner> {
    try {
      const response = await fetch(`${this.apiUrl}/api/partners/`, {
        method: 'POST',
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      });

      if (response.status === 400) {
        const errorData = await response.json();
        throw new RepositoryError('Invalid partner data', 'VALIDATION', errorData);
      }

      if (!response.ok) {
        throw new Error(`Failed to create partner: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      if (error instanceof RepositoryError) {
        throw error;
      }
      console.error('Error creating partner:', error);
      throw new RepositoryError('Failed to create partner', 'UNKNOWN', error);
    }
  }

  async update(id: string, data: Partial<PartnerFormData>): Promise<Partner> {
    try {
      const response = await fetch(`${this.apiUrl}/api/partners/${id}/`, {
        method: 'PATCH',
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      });

      if (response.status === 404) {
        throw new RepositoryError('Partner not found', 'NOT_FOUND');
      }

      if (response.status === 400) {
        const errorData = await response.json();
        throw new RepositoryError('Invalid partner data', 'VALIDATION', errorData);
      }

      if (!response.ok) {
        throw new Error(`Failed to update partner: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      if (error instanceof RepositoryError) {
        throw error;
      }
      console.error('Error updating partner:', error);
      throw new RepositoryError('Failed to update partner', 'UNKNOWN', error);
    }
  }

  async delete(id: string): Promise<void> {
    try {
      const response = await fetch(`${this.apiUrl}/api/partners/${id}/`, {
        method: 'DELETE',
        headers: await getAuthHeaders(),
      });

      if (response.status === 404) {
        throw new RepositoryError('Partner not found', 'NOT_FOUND');
      }

      if (!response.ok && response.status !== 204) {
        throw new Error(`Failed to delete partner: ${response.statusText}`);
      }
    } catch (error) {
      if (error instanceof RepositoryError) {
        throw error;
      }
      console.error('Error deleting partner:', error);
      throw new RepositoryError('Failed to delete partner', 'UNKNOWN', error);
    }
  }

  async submitPartnershipApplication(data: PartnerFormData): Promise<{ success: boolean; message: string }> {
    try {
      const response = await fetch(`${this.apiUrl}/api/partners/apply/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (response.status === 400) {
        const errorData = await response.json();
        throw new RepositoryError('Invalid application data', 'VALIDATION', errorData);
      }

      if (!response.ok) {
        throw new Error(`Failed to submit partnership application: ${response.statusText}`);
      }

      const result = await response.json();
      return {
        success: true,
        message: result.message || 'Partnership application submitted successfully.',
      };
    } catch (error) {
      if (error instanceof RepositoryError) {
        throw error;
      }
      console.error('Error submitting partnership application:', error);
      throw new RepositoryError('Failed to submit partnership application', 'UNKNOWN', error);
    }
  }

  async getActivePartners(): Promise<Partner[]> {
    try {
      const response = await fetch(`${this.apiUrl}/api/partners/active/`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch active partners: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching active partners:', error);
      throw new RepositoryError('Failed to fetch active partners', 'UNKNOWN', error);
    }
  }
}