import { LocationRepository } from './repo.interface';
import { Location, CreateLocationDTO, UpdateLocationDTO } from '../types';
import { getAuthHeaders, apiUrl } from '@/shared/utils/apiConfig';

class DjangoLocationRepository implements LocationRepository {
  private apiUrl = apiUrl;

  async getAll(): Promise<Location[]> {
    try {
      const response = await fetch(`${this.apiUrl}/api/locations/`, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch locations: ${response.statusText}`);
      }

      const data = await response.json();
      return data.data.map(this.mapToLocation);
    } catch (error) {
      console.error('Error fetching locations:', error);
      throw error;
    }
  }

  async getById(id: string): Promise<Location> {
    try {
      const response = await fetch(`${this.apiUrl}/api/locations/${id}/`, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch location: ${response.statusText}`);
      }

      const data = await response.json();
      return this.mapToLocation(data.data);
    } catch (error) {
      console.error('Error fetching location:', error);
      throw error;
    }
  }

  async create(data: CreateLocationDTO): Promise<Location> {
    try {
      const response = await fetch(`${this.apiUrl}/api/locations/`, {
        method: 'POST',
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error(`Failed to create location: ${response.statusText}`);
      }

      const responseData = await response.json();
      return this.mapToLocation(responseData.data);
    } catch (error) {
      console.error('Error creating location:', error);
      throw error;
    }
  }

  async update(id: string, data: UpdateLocationDTO): Promise<Location> {
    try {
      const response = await fetch(`${this.apiUrl}/api/locations/${id}/`, {
        method: 'PATCH',
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error(`Failed to update location: ${response.statusText}`);
      }

      const responseData = await response.json();
      return this.mapToLocation(responseData.data);
    } catch (error) {
      console.error('Error updating location:', error);
      throw error;
    }
  }

  async delete(id: string): Promise<void> {
    try {
      const response = await fetch(`${this.apiUrl}/api/locations/${id}/`, {
        method: 'DELETE',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to delete location: ${response.statusText}`);
      }
    } catch (error) {
      console.error('Error deleting location:', error);
      throw error;
    }
  }

  private mapToLocation(data: any): Location {
    return {
      id: data.id,
      title: data.title,
      street_address: data.street_address,
      address_line_2: data.address_line_2,
      city: data.city,
      state: data.state,
      postal_code: data.postal_code,
      country: data.country,
      created_at: data.created_at
    };
  }
}

export const djangoLocationRepository = new DjangoLocationRepository();