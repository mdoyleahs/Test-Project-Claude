/**
 * Django Household Repository Implementation
 */

import { getAuthHeaders, apiUrl } from '@/shared/utils/apiConfig';
import type { IHouseholdRepository } from './repo.interface';
import type { Household, HouseholdMember, CreateHouseholdMemberRequest } from '../types';

export class DjangoHouseholdRepository implements IHouseholdRepository {
  private apiUrl = apiUrl;

  async getMyHousehold(): Promise<Household> {
    try {
      const response = await fetch(`${this.apiUrl}/api/households/my-household/`, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch household: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching household:', error);
      throw error;
    }
  }

  async getMyHouseholdMembers(): Promise<HouseholdMember[]> {
    try {
      const response = await fetch(`${this.apiUrl}/api/households/my-household/members/`, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch household members: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching household members:', error);
      throw error;
    }
  }

  async addMemberToMyHousehold(member: CreateHouseholdMemberRequest): Promise<HouseholdMember> {
    try {
      const response = await fetch(`${this.apiUrl}/api/households/my-household/members/`, {
        method: 'POST',
        headers: await getAuthHeaders(),
        body: JSON.stringify(member),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Failed to add household member: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error adding household member:', error);
      throw error;
    }
  }
}
