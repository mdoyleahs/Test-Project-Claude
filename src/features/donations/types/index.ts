export interface Donation {
  id: string;
  userId: string;
  amount: number;
  currency: string;
  type: 'one-time' | 'recurring';
  frequency?: 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  status: 'completed' | 'pending' | 'failed' | 'cancelled';
  paymentMethodId?: string;
  stripePaymentIntentId?: string;
  stripeSubscriptionId?: string;
  campaignId?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface DonationReceipt {
  id: string;
  donationId: string;
  receiptNumber: string;
  receiptUrl: string;
  createdAt: Date;
}

export interface PaymentMethod {
  id: string;
  userId?: string;
  stripePaymentMethodId?: string;
  type: 'card' | 'bank';
  lastFour: string;
  brand?: string;
  bankName?: string;
  expiryMonth: number;
  expiryYear: number;
  isDefault: boolean;
  createdAt?: Date;
}

export interface Campaign {
  id: string;
  title: string;
  description: string;
  goal: number;
  raised: number;
  image: string;
  startDate: Date;
  endDate: Date;
  isActive: boolean;
  category: string;
}

export interface DonationCampaign {
  id: string;
  title: string;
  description: string;
  goal: number;
  raised: number;
  endDate: string;
  isActive: boolean;
  imageUrl: string;
}

export interface DonationRecord {
  id: string;
  amount: number;
  date: string;
  campaignId: string;
  campaignName: string;
  isRecurring: boolean;
  status: 'completed' | 'pending' | 'failed';
  paymentMethod: 'card' | 'bank';
}

export interface DonorMetrics {
  totalLifetime?: number;
  totalThisYear?: number;
  totalDonated: number;
  averageDonation: number;
  donationCount: number;
  recurringDonations: number;
  firstDonationDate?: Date;
  lastDonationDate: string | null;
}

export interface RecurringDonation {
  id: string;
  userId: string;
  amount: number;
  frequency: 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  status: 'active' | 'paused' | 'cancelled';
  stripeSubscriptionId: string;
  paymentMethodId: string;
  nextPaymentDate: Date;
  createdAt: Date;
  updatedAt: Date;
}/**
 * Donations Domain Types (DTOs)
 * These types define the shape of data for this feature
 */

// Core donation entity
export interface Donation {
  id: string;
  userId: string;
  amount: number;
  currency: string;
  type: 'one-time' | 'recurring';
  frequency?: 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  status: 'completed' | 'pending' | 'failed' | 'cancelled';
  paymentMethodId?: string;
  stripePaymentIntentId?: string;
  stripeSubscriptionId?: string;
  campaignId?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Campaign entity
export interface DonationCampaign {
  id: string;
  title: string;
  description: string;
  goal: number;
  raised: number;
  endDate: string;
  isActive: boolean;
  imageUrl: string;
  category?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Donation record for history
export interface DonationRecord {
  id: string;
  amount: number;
  date: string;
  campaignId: string;
  campaignName: string;
  isRecurring: boolean;
  status: 'completed' | 'pending' | 'failed';
  paymentMethod: 'card' | 'bank';
}

// Payment method entity
export interface PaymentMethod {
  id: string;
  userId?: string;
  stripePaymentMethodId?: string;
  type: 'card' | 'bank';
  lastFour: string;
  brand?: string;
  bankName?: string;
  expiryMonth: number;
  expiryYear: number;
  isDefault: boolean;
  createdAt?: Date;
}

// Donor metrics
export interface DonorMetrics {
  totalLifetime?: number;
  totalThisYear?: number;
  totalDonated: number;
  averageDonation: number;
  donationCount: number;
  recurringDonations: number;
  firstDonationDate?: Date;
  lastDonationDate: string | null;
}

// Create DTOs
export interface CreateDonationDTO {
  amount: number;
  campaignId?: string;
  type: 'one-time' | 'recurring';
  frequency?: 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  paymentMethodId?: string;
  notes?: string;
}

export interface CreateCampaignDTO {
  title: string;
  description: string;
  goal: number;
  endDate: string;
  imageUrl?: string;
  category?: string;
}

export interface CreatePaymentMethodDTO {
  type: 'card' | 'bank';
  stripePaymentMethodId: string;
  lastFour: string;
  brand?: string;
  bankName?: string;
  expiryMonth?: number;
  expiryYear?: number;
  isDefault?: boolean;
}

// Update DTOs
export interface UpdateDonationDTO {
  id: string;
  status?: 'completed' | 'pending' | 'failed' | 'cancelled';
  notes?: string;
}

export interface UpdateCampaignDTO {
  id: string;
  title?: string;
  description?: string;
  goal?: number;
  raised?: number;
  endDate?: string;
  isActive?: boolean;
  imageUrl?: string;
}

// Filter DTOs
export interface DonationFilters {
  userId?: string;
  campaignId?: string;
  status?: 'completed' | 'pending' | 'failed' | 'cancelled';
  type?: 'one-time' | 'recurring';
  startDate?: string;
  endDate?: string;
  limit?: number;
  offset?: number;
  orderBy?: 'amount' | 'date' | 'createdAt';
  orderDirection?: 'asc' | 'desc';
}

export interface CampaignFilters {
  isActive?: boolean;
  category?: string;
  searchTerm?: string;
  limit?: number;
  offset?: number;
  orderBy?: 'raised' | 'goal' | 'endDate' | 'createdAt';
  orderDirection?: 'asc' | 'desc';
}

// Response types
export interface DonationResponse {
  data: Donation;
  success: boolean;
  message?: string;
}

export interface DonationListResponse {
  data: Donation[];
  success: boolean;
  message?: string;
  totalCount?: number;
  page?: number;
  totalPages?: number;
}

export interface CampaignResponse {
  data: DonationCampaign;
  success: boolean;
  message?: string;
}

export interface CampaignListResponse {
  data: DonationCampaign[];
  success: boolean;
  message?: string;
  totalCount?: number;
  page?: number;
  totalPages?: number;
}

export interface PaymentMethodResponse {
  data: PaymentMethod;
  success: boolean;
  message?: string;
}

export interface PaymentMethodListResponse {
  data: PaymentMethod[];
  success: boolean;
  message?: string;
}

export interface DonorMetricsResponse {
  data: DonorMetrics;
  success: boolean;
  message?: string;
}

// Default values
export const DEFAULT_PAGE_SIZE = 20;