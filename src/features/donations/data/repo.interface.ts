/**
 * Donations Repository Interface
 * Defines the contract for data operations
 */

import type {
  Donation,
  DonationCampaign,
  DonationRecord,
  PaymentMethod,
  DonorMetrics,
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

export interface IDonationsRepository {
  // Campaign operations
  getActiveCampaigns(filters?: CampaignFilters): Promise<CampaignListResponse>;
  getCampaignById(id: string): Promise<CampaignResponse>;
  createCampaign(data: CreateCampaignDTO): Promise<CampaignResponse>;
  updateCampaign(data: UpdateCampaignDTO): Promise<CampaignResponse>;
  deleteCampaign(id: string): Promise<{ success: boolean; message?: string }>;
  
  // Donation operations
  getUserDonationHistory(userId: string, filters?: DonationFilters): Promise<DonationListResponse>;
  makeDonation(userId: string, data: CreateDonationDTO): Promise<DonationResponse>;
  updateDonationStatus(data: UpdateDonationDTO): Promise<DonationResponse>;
  getDonation(id: string): Promise<DonationResponse>;
  
  // Payment method operations
  getUserPaymentMethods(userId: string): Promise<PaymentMethodListResponse>;
  addPaymentMethod(userId: string, data: CreatePaymentMethodDTO): Promise<PaymentMethodResponse>;
  removePaymentMethod(id: string): Promise<{ success: boolean; message?: string }>;
  setDefaultPaymentMethod(userId: string, paymentMethodId: string): Promise<PaymentMethodResponse>;
  
  // Metrics operations
  getUserDonorMetrics(userId: string): Promise<DonorMetricsResponse>;
  getCampaignMetrics(campaignId: string): Promise<{ raised: number; donorCount: number; averageDonation: number }>;
}

export class RepositoryError extends Error {
  constructor(
    message: string,
    public code: 'NOT_FOUND' | 'VALIDATION' | 'CONFLICT' | 'UNAUTHORIZED' | 'UNKNOWN',
    public details?: any
  ) {
    super(message);
    this.name = 'RepositoryError';
  }
}