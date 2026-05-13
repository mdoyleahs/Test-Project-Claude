/**
 * Django Donations Repository
 * Implementation for Django REST API data operations
 */

import type { IDonationsRepository } from './repo.interface';
import { RepositoryError } from './repo.interface';
import type {
  CreateDonationDTO,
  CreateCampaignDTO,
  CreatePaymentMethodDTO,
  UpdateDonationDTO,
  UpdateCampaignDTO,
  DonationFilters,
  CampaignFilters,
  DonationResponse,
  DonationListResponse,
  CampaignResponse,
  CampaignListResponse,
  PaymentMethodResponse,
  PaymentMethodListResponse,
  DonorMetricsResponse
} from '../types';
import { getAuthHeaders, apiUrl } from '@/shared/utils/apiConfig';

export class DjangoDonationsRepository implements IDonationsRepository {
  private apiUrl = apiUrl;
  // Campaign operations
  async getActiveCampaigns(filters?: CampaignFilters): Promise<CampaignListResponse> {
    try {
      const params = filters ? new URLSearchParams(filters as any).toString() : '';
      const url = params ? `${this.apiUrl}/api/campaigns/?${params}` : `${this.apiUrl}/api/campaigns/`;

      const response = await fetch(url, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch campaigns: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching campaigns:', error);
      throw new RepositoryError('Failed to fetch campaigns', 'UNKNOWN', error);
    }
  }

  async getCampaignById(id: string): Promise<CampaignResponse> {
    try {
      const response = await fetch(`${this.apiUrl}/api/campaigns/${id}/`, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (response.status === 404) {
        throw new RepositoryError('Campaign not found', 'NOT_FOUND');
      }

      if (!response.ok) {
        throw new Error(`Failed to fetch campaign: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching campaign:', error);
      if (error instanceof RepositoryError) {
        throw error;
      }
      throw new RepositoryError('Failed to fetch campaign', 'UNKNOWN', error);
    }
  }

  async createCampaign(data: CreateCampaignDTO): Promise<CampaignResponse> {
    try {
      const response = await fetch(`${this.apiUrl}/api/campaigns/`, {
        method: 'POST',
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      });

      if (response.status === 400) {
        throw new RepositoryError('Invalid campaign data', 'VALIDATION');
      }

      if (!response.ok) {
        throw new Error(`Failed to create campaign: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error creating campaign:', error);
      if (error instanceof RepositoryError) {
        throw error;
      }
      throw new RepositoryError('Failed to create campaign', 'UNKNOWN', error);
    }
  }

  async updateCampaign(data: UpdateCampaignDTO): Promise<CampaignResponse> {
    try {
      const response = await fetch(`${this.apiUrl}/api/campaigns/${data.id}/`, {
        method: 'PATCH',
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      });

      if (response.status === 404) {
        throw new RepositoryError('Campaign not found', 'NOT_FOUND');
      }

      if (response.status === 400) {
        throw new RepositoryError('Invalid campaign data', 'VALIDATION');
      }

      if (!response.ok) {
        throw new Error(`Failed to update campaign: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error updating campaign:', error);
      if (error instanceof RepositoryError) {
        throw error;
      }
      throw new RepositoryError('Failed to update campaign', 'UNKNOWN', error);
    }
  }

  async deleteCampaign(id: string): Promise<{ success: boolean; message?: string }> {
    try {
      const response = await fetch(`${this.apiUrl}/api/campaigns/${id}/`, {
        method: 'DELETE',
        headers: await getAuthHeaders(),
      });

      if (response.status === 404) {
        return { success: false, message: 'Campaign not found' };
      }

      if (!response.ok) {
        return { success: false, message: 'Failed to delete campaign' };
      }

      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        return await response.json();
      }
      return { success: true };
    } catch (error) {
      console.error('Error deleting campaign:', error);
      return { success: false, message: 'Failed to delete campaign' };
    }
  }

  // Donation operations
  async getUserDonationHistory(userId: string, filters?: DonationFilters): Promise<DonationListResponse> {
    try {
      const params = filters ? new URLSearchParams(filters as any).toString() : '';
      const url = params ? `${this.apiUrl}/api/users/${userId}/donations/?${params}` : `${this.apiUrl}/api/users/${userId}/donations/`;

      const response = await fetch(url, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch donation history: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching donation history:', error);
      throw new RepositoryError('Failed to fetch donation history', 'UNKNOWN', error);
    }
  }

  async makeDonation(userId: string, data: CreateDonationDTO): Promise<DonationResponse> {
    try {
      const response = await fetch(`${this.apiUrl}/api/users/${userId}/donations/`, {
        method: 'POST',
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      });

      if (response.status === 400) {
        throw new RepositoryError('Invalid donation data', 'VALIDATION');
      }

      if (!response.ok) {
        throw new Error(`Failed to process donation: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error making donation:', error);
      if (error instanceof RepositoryError) {
        throw error;
      }
      throw new RepositoryError('Failed to process donation', 'UNKNOWN', error);
    }
  }

  async updateDonationStatus(data: UpdateDonationDTO): Promise<DonationResponse> {
    try {
      const response = await fetch(`${this.apiUrl}/api/donations/${data.id}/`, {
        method: 'PATCH',
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      });

      if (response.status === 404) {
        throw new RepositoryError('Donation not found', 'NOT_FOUND');
      }

      if (response.status === 400) {
        throw new RepositoryError('Invalid donation data', 'VALIDATION');
      }

      if (!response.ok) {
        throw new Error(`Failed to update donation: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error updating donation status:', error);
      if (error instanceof RepositoryError) {
        throw error;
      }
      throw new RepositoryError('Failed to update donation', 'UNKNOWN', error);
    }
  }

  async getDonation(id: string): Promise<DonationResponse> {
    try {
      const response = await fetch(`${this.apiUrl}/api/donations/${id}/`, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (response.status === 404) {
        throw new RepositoryError('Donation not found', 'NOT_FOUND');
      }

      if (!response.ok) {
        throw new Error(`Failed to fetch donation: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching donation:', error);
      if (error instanceof RepositoryError) {
        throw error;
      }
      throw new RepositoryError('Failed to fetch donation', 'UNKNOWN', error);
    }
  }

  // Payment method operations
  async getUserPaymentMethods(userId: string): Promise<PaymentMethodListResponse> {
    try {
      const response = await fetch(`${this.apiUrl}/api/users/${userId}/payment-methods/`, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch payment methods: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching payment methods:', error);
      throw new RepositoryError('Failed to fetch payment methods', 'UNKNOWN', error);
    }
  }

  async addPaymentMethod(userId: string, data: CreatePaymentMethodDTO): Promise<PaymentMethodResponse> {
    try {
      const response = await fetch(`${this.apiUrl}/api/users/${userId}/payment-methods/`, {
        method: 'POST',
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      });

      if (response.status === 400) {
        throw new RepositoryError('Invalid payment method data', 'VALIDATION');
      }

      if (!response.ok) {
        throw new Error(`Failed to add payment method: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error adding payment method:', error);
      if (error instanceof RepositoryError) {
        throw error;
      }
      throw new RepositoryError('Failed to add payment method', 'UNKNOWN', error);
    }
  }

  async removePaymentMethod(id: string): Promise<{ success: boolean; message?: string }> {
    try {
      const response = await fetch(`${this.apiUrl}/api/payment-methods/${id}/`, {
        method: 'DELETE',
        headers: await getAuthHeaders(),
      });

      if (response.status === 404) {
        return { success: false, message: 'Payment method not found' };
      }

      if (!response.ok) {
        return { success: false, message: 'Failed to remove payment method' };
      }

      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        return await response.json();
      }
      return { success: true };
    } catch (error) {
      console.error('Error removing payment method:', error);
      return { success: false, message: 'Failed to remove payment method' };
    }
  }

  async setDefaultPaymentMethod(userId: string, paymentMethodId: string): Promise<PaymentMethodResponse> {
    try {
      const response = await fetch(`${this.apiUrl}/api/users/${userId}/payment-methods/${paymentMethodId}/set-default/`, {
        method: 'PATCH',
        headers: await getAuthHeaders(),
        body: JSON.stringify({}),
      });

      if (response.status === 404) {
        throw new RepositoryError('Payment method not found', 'NOT_FOUND');
      }

      if (!response.ok) {
        throw new Error(`Failed to set default payment method: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error setting default payment method:', error);
      if (error instanceof RepositoryError) {
        throw error;
      }
      throw new RepositoryError('Failed to set default payment method', 'UNKNOWN', error);
    }
  }

  // Metrics operations
  async getUserDonorMetrics(userId: string): Promise<DonorMetricsResponse> {
    try {
      const response = await fetch(`${this.apiUrl}/api/users/${userId}/donor-metrics/`, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch donor metrics: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching donor metrics:', error);
      throw new RepositoryError('Failed to fetch donor metrics', 'UNKNOWN', error);
    }
  }

  async getCampaignMetrics(campaignId: string): Promise<{ raised: number; donorCount: number; averageDonation: number }> {
    try {
      const response = await fetch(`${this.apiUrl}/api/campaigns/${campaignId}/metrics/`, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (response.status === 404) {
        throw new RepositoryError('Campaign not found', 'NOT_FOUND');
      }

      if (!response.ok) {
        throw new Error(`Failed to fetch campaign metrics: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching campaign metrics:', error);
      if (error instanceof RepositoryError) {
        throw error;
      }
      throw new RepositoryError('Failed to fetch campaign metrics', 'UNKNOWN', error);
    }
  }
}