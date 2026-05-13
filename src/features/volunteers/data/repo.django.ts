/**
 * Django Volunteers Repository
 * Implementation for Django REST API data operations
 */

import type { IVolunteerOpportunityRepository } from './repo.interface';
import { RepositoryError } from './repo.interface';
import type {
  VolunteerOpportunity,
  CreateVolunteerOpportunityDTO,
  UpdateVolunteerOpportunityDTO,
  VolunteerOpportunityFilters,
  VolunteerOpportunityResponse,
  VolunteerOpportunityListResponse,
  CreateVolunteerRegistrationDTO,
  VolunteerRegistrationResponse
} from '../types';
import { getAuthHeaders, apiUrl } from '@/shared/utils/apiConfig';

export class DjangoVolunteerOpportunityRepository implements IVolunteerOpportunityRepository {
  private apiUrl = apiUrl;

  async list(filters?: VolunteerOpportunityFilters): Promise<VolunteerOpportunityListResponse> {
    try {
      // Build query string from filters if provided
      const queryParams = filters ? new URLSearchParams(filters as any).toString() : '';
      const url = queryParams ? `${this.apiUrl}/api/volunteers/opportunities/?${queryParams}` : `${this.apiUrl}/api/volunteers/opportunities/`;

      const response = await fetch(url, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch volunteer opportunities: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching volunteer opportunities:', error);
      throw new RepositoryError('Failed to fetch volunteer opportunities', 'UNKNOWN', error);
    }
  }

  async get(id: string): Promise<VolunteerOpportunityResponse> {
    try {
      const response = await fetch(`${this.apiUrl}/api/volunteers/opportunities/${id}/`, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw new RepositoryError('Volunteer opportunity not found', 'NOT_FOUND', undefined);
        }
        throw new Error(`Failed to fetch volunteer opportunity: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      if (error instanceof RepositoryError) throw error;
      console.error('Error fetching volunteer opportunity:', error);
      throw new RepositoryError('Failed to fetch volunteer opportunity', 'UNKNOWN', error);
    }
  }

  async create(data: CreateVolunteerOpportunityDTO): Promise<VolunteerOpportunityResponse> {
    try {
      const response = await fetch(`${this.apiUrl}/api/volunteers/opportunities/`, {
        method: 'POST',
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        if (response.status === 400) {
          throw new RepositoryError('Invalid volunteer opportunity data', 'VALIDATION', undefined);
        }
        throw new Error(`Failed to create volunteer opportunity: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      if (error instanceof RepositoryError) throw error;
      console.error('Error creating volunteer opportunity:', error);
      throw new RepositoryError('Failed to create volunteer opportunity', 'UNKNOWN', error);
    }
  }

  async update(data: UpdateVolunteerOpportunityDTO): Promise<VolunteerOpportunityResponse> {
    try {
      const response = await fetch(`${this.apiUrl}/api/volunteers/opportunities/${data.id}/update/`, {
        method: 'PATCH',
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw new RepositoryError('Volunteer opportunity not found', 'NOT_FOUND', undefined);
        }
        if (response.status === 400) {
          throw new RepositoryError('Invalid volunteer opportunity data', 'VALIDATION', undefined);
        }
        throw new Error(`Failed to update volunteer opportunity: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      if (error instanceof RepositoryError) throw error;
      console.error('Error updating volunteer opportunity:', error);
      throw new RepositoryError('Failed to update volunteer opportunity', 'UNKNOWN', error);
    }
  }

  async remove(id: string): Promise<{ success: boolean; message?: string }> {
    try {
      const response = await fetch(`${this.apiUrl}/api/volunteers/opportunities/${id}/delete/`, {
        method: 'DELETE',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        if (response.status === 404) {
          return { success: false, message: 'Volunteer opportunity not found' };
        }
        throw new Error(`Failed to delete volunteer opportunity: ${response.statusText}`);
      }

      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        return await response.json();
      }
      return { success: true };
    } catch (error) {
      console.error('Error removing volunteer opportunity:', error);
      return { success: false, message: 'Failed to remove volunteer opportunity' };
    }
  }

  async register(data: CreateVolunteerRegistrationDTO): Promise<VolunteerRegistrationResponse> {
    try {
      const response = await fetch(`${this.apiUrl}/api/volunteers/register/`, {
        method: 'POST',
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        if (response.status === 400) {
          throw new RepositoryError('Invalid registration data', 'VALIDATION', undefined);
        }
        if (response.status === 409) {
          throw new RepositoryError('Already registered for this opportunity', 'CONFLICT', undefined);
        }
        throw new Error(`Failed to register for opportunity: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      if (error instanceof RepositoryError) throw error;
      console.error('Error registering for opportunity:', error);
      throw new RepositoryError('Failed to register for opportunity', 'UNKNOWN', error);
    }
  }
}