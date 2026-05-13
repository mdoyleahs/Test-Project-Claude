/**
 * Django Missions Repository
 * Implementation for Django REST API data operations
 */

import { MissionRepository } from './repo.interface';
import { Mission, MissionFilter } from '../types';
import { getAuthHeaders, apiUrl } from '@/shared/utils/apiConfig';

export class DjangoMissionRepository implements MissionRepository {
  private apiUrl = apiUrl;

  async list(filter?: MissionFilter): Promise<Mission[]> {
    try {
      const params = filter ? new URLSearchParams(Object.entries(filter).map(([key, value]) => [key, String(value)])) : '';
      const url = `${this.apiUrl}/api/missions/${params ? `?${params}` : ''}`;

      const response = await fetch(url, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch missions: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching missions:', error);
      throw error;
    }
  }

  async get(id: string): Promise<Mission | null> {
    try {
      const response = await fetch(`${this.apiUrl}/api/missions/${id}/`, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (response.status === 404) {
        return null;
      }

      if (!response.ok) {
        throw new Error(`Failed to fetch mission: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching mission:', error);
      throw error;
    }
  }
}