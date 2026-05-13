/**
 * Mock Repository Implementation for Donations
 * In-memory implementation for development and testing
 */

import type {
  Donation,
  DonationCampaign,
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
  DonorMetricsResponse,
  DEFAULT_PAGE_SIZE
} from '../types';
import type { IDonationsRepository } from './repo.interface';
import { RepositoryError } from './repo.interface';

export class MockDonationsRepository implements IDonationsRepository {
  private campaigns: Map<string, DonationCampaign> = new Map();
  private donations: Map<string, Donation> = new Map();
  private paymentMethods: Map<string, PaymentMethod> = new Map();
  private nextCampaignId = 1;
  private nextDonationId = 1;
  private nextPaymentMethodId = 1;

  constructor() {
    this.initializeSampleData();
  }

  private initializeSampleData(): void {
    // Sample campaigns
    const sampleCampaigns: DonationCampaign[] = [
      {
        id: '1',
        title: 'Holiday Food Drive 2024',
        description: 'Help us provide holiday meals to families in need. Every donation helps us provide nutritious food and holiday treats to those facing food insecurity during the holiday season.',
        goal: 50000,
        raised: 32500,
        endDate: '2024-12-31',
        isActive: true,
        imageUrl: '/images/holiday-food-drive.jpg',
        category: 'food',
        createdAt: new Date('2024-11-01'),
        updatedAt: new Date('2024-11-01')
      },
      {
        id: '2',
        title: 'Back to School Supply Fund',
        description: 'Support students with essential school supplies. Your contribution provides backpacks, notebooks, pencils, and other necessary items for children starting the new school year.',
        goal: 25000,
        raised: 18750,
        endDate: '2024-08-31',
        isActive: true,
        imageUrl: '/images/school-supplies.jpg',
        category: 'education',
        createdAt: new Date('2024-07-01'),
        updatedAt: new Date('2024-07-01')
      },
      {
        id: '3',
        title: 'Winter Clothing Initiative',
        description: 'Keep our community warm this winter. Donations fund the purchase of coats, gloves, hats, and warm clothing for individuals experiencing homelessness.',
        goal: 35000,
        raised: 28900,
        endDate: '2024-03-31',
        isActive: true,
        imageUrl: '/images/winter-clothing.jpg',
        category: 'clothing',
        createdAt: new Date('2024-01-15'),
        updatedAt: new Date('2024-01-15')
      },
      {
        id: '4',
        title: 'Community Health & Wellness Fund',
        description: 'Support health initiatives in our community. Your donation helps provide medical supplies, health screenings, and wellness programs for underserved populations.',
        goal: 75000,
        raised: 45000,
        endDate: '2024-12-31',
        isActive: true,
        imageUrl: '/images/health-wellness.jpg',
        category: 'health',
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01')
      }
    ];

    // Sample donations
    const sampleDonations: Donation[] = [
      {
        id: '1',
        userId: 'user-1',
        amount: 100,
        currency: 'USD',
        type: 'one-time',
        status: 'completed',
        campaignId: '1',
        paymentMethodId: '1',
        createdAt: new Date('2024-11-15'),
        updatedAt: new Date('2024-11-15')
      },
      {
        id: '2',
        userId: 'user-1',
        amount: 50,
        currency: 'USD',
        type: 'recurring',
        frequency: 'monthly',
        status: 'completed',
        campaignId: '4',
        paymentMethodId: '1',
        createdAt: new Date('2024-10-01'),
        updatedAt: new Date('2024-10-01')
      },
      {
        id: '3',
        userId: 'user-2',
        amount: 250,
        currency: 'USD',
        type: 'one-time',
        status: 'completed',
        campaignId: '2',
        paymentMethodId: '2',
        notes: 'In memory of Mrs. Johnson, beloved teacher',
        createdAt: new Date('2024-07-20'),
        updatedAt: new Date('2024-07-20')
      }
    ];

    // Sample payment methods
    const samplePaymentMethods: PaymentMethod[] = [
      {
        id: '1',
        userId: 'user-1',
        type: 'card',
        lastFour: '4242',
        brand: 'Visa',
        expiryMonth: 12,
        expiryYear: 2025,
        isDefault: true,
        createdAt: new Date('2024-01-01')
      },
      {
        id: '2',
        userId: 'user-2',
        type: 'card',
        lastFour: '5555',
        brand: 'Mastercard',
        expiryMonth: 6,
        expiryYear: 2026,
        isDefault: true,
        createdAt: new Date('2024-02-01')
      }
    ];

    sampleCampaigns.forEach(campaign => this.campaigns.set(campaign.id, campaign));
    sampleDonations.forEach(donation => this.donations.set(donation.id, donation));
    samplePaymentMethods.forEach(method => this.paymentMethods.set(method.id, method));
    
    this.nextCampaignId = 5;
    this.nextDonationId = 4;
    this.nextPaymentMethodId = 3;
  }

  private async delay(ms: number = 100): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Campaign operations
  async getActiveCampaigns(filters?: CampaignFilters): Promise<CampaignListResponse> {
    await this.delay();
    
    let campaigns = Array.from(this.campaigns.values());
    
    // Apply filters
    if (filters?.isActive !== undefined) {
      campaigns = campaigns.filter(c => c.isActive === filters.isActive);
    } else {
      // Default to active campaigns
      campaigns = campaigns.filter(c => c.isActive);
    }
    
    if (filters?.category) {
      campaigns = campaigns.filter(c => c.category === filters.category);
    }
    
    if (filters?.searchTerm) {
      const term = filters.searchTerm.toLowerCase();
      campaigns = campaigns.filter(c =>
        c.title.toLowerCase().includes(term) ||
        c.description.toLowerCase().includes(term)
      );
    }
    
    // Sort campaigns
    if (filters?.orderBy) {
      campaigns.sort((a, b) => {
        let aVal: any, bVal: any;
        
        switch (filters.orderBy) {
          case 'raised':
            aVal = a.raised;
            bVal = b.raised;
            break;
          case 'goal':
            aVal = a.goal;
            bVal = b.goal;
            break;
          case 'endDate':
            aVal = new Date(a.endDate).getTime();
            bVal = new Date(b.endDate).getTime();
            break;
          default:
            aVal = a.createdAt.getTime();
            bVal = b.createdAt.getTime();
        }
        
        const direction = filters.orderDirection === 'desc' ? -1 : 1;
        return aVal < bVal ? -direction : direction;
      });
    }
    
    // Apply pagination
    const limit = filters?.limit || DEFAULT_PAGE_SIZE;
    const offset = filters?.offset || 0;
    const paginatedCampaigns = campaigns.slice(offset, offset + limit);
    
    return {
      data: paginatedCampaigns,
      success: true,
      totalCount: campaigns.length,
      page: Math.floor(offset / limit) + 1,
      totalPages: Math.ceil(campaigns.length / limit)
    };
  }

  async getCampaignById(id: string): Promise<CampaignResponse> {
    await this.delay();
    
    const campaign = this.campaigns.get(id);
    if (!campaign) {
      throw new RepositoryError(`Campaign with id ${id} not found`, 'NOT_FOUND');
    }
    
    return { data: campaign, success: true };
  }

  async createCampaign(data: CreateCampaignDTO): Promise<CampaignResponse> {
    await this.delay();
    
    const newCampaign: DonationCampaign = {
      id: String(this.nextCampaignId++),
      title: data.title,
      description: data.description,
      goal: data.goal,
      raised: 0,
      endDate: data.endDate,
      isActive: true,
      imageUrl: data.imageUrl || '/images/default-campaign.jpg',
      category: data.category,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    this.campaigns.set(newCampaign.id, newCampaign);
    return { data: newCampaign, success: true, message: 'Campaign created successfully' };
  }

  async updateCampaign(data: UpdateCampaignDTO): Promise<CampaignResponse> {
    await this.delay();
    
    const campaign = this.campaigns.get(data.id);
    if (!campaign) {
      throw new RepositoryError(`Campaign with id ${data.id} not found`, 'NOT_FOUND');
    }
    
    const updatedCampaign = {
      ...campaign,
      ...data,
      updatedAt: new Date()
    };
    
    this.campaigns.set(data.id, updatedCampaign);
    return { data: updatedCampaign, success: true, message: 'Campaign updated successfully' };
  }

  async deleteCampaign(id: string): Promise<{ success: boolean; message?: string }> {
    await this.delay();
    
    if (!this.campaigns.has(id)) {
      throw new RepositoryError(`Campaign with id ${id} not found`, 'NOT_FOUND');
    }
    
    this.campaigns.delete(id);
    return { success: true, message: 'Campaign deleted successfully' };
  }

  // Donation operations
  async getUserDonationHistory(userId: string, filters?: DonationFilters): Promise<DonationListResponse> {
    await this.delay();
    
    let donations = Array.from(this.donations.values())
      .filter(d => d.userId === userId);
    
    // Apply filters
    if (filters?.status) {
      donations = donations.filter(d => d.status === filters.status);
    }
    
    if (filters?.type) {
      donations = donations.filter(d => d.type === filters.type);
    }
    
    if (filters?.campaignId) {
      donations = donations.filter(d => d.campaignId === filters.campaignId);
    }
    
    // Sort donations
    donations.sort((a, b) => {
      const aTime = a.createdAt.getTime();
      const bTime = b.createdAt.getTime();
      return filters?.orderDirection === 'asc' ? aTime - bTime : bTime - aTime;
    });
    
    // Apply pagination
    const limit = filters?.limit || DEFAULT_PAGE_SIZE;
    const offset = filters?.offset || 0;
    const paginatedDonations = donations.slice(offset, offset + limit);
    
    return {
      data: paginatedDonations,
      success: true,
      totalCount: donations.length,
      page: Math.floor(offset / limit) + 1,
      totalPages: Math.ceil(donations.length / limit)
    };
  }

  async makeDonation(userId: string, data: CreateDonationDTO): Promise<DonationResponse> {
    await this.delay();
    
    const newDonation: Donation = {
      id: String(this.nextDonationId++),
      userId,
      amount: data.amount,
      currency: 'USD',
      type: data.type,
      frequency: data.frequency,
      status: 'pending',
      campaignId: data.campaignId,
      paymentMethodId: data.paymentMethodId,
      notes: data.notes,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    this.donations.set(newDonation.id, newDonation);
    
    // Simulate payment processing
    setTimeout(() => {
      newDonation.status = 'completed';
      newDonation.updatedAt = new Date();
      
      // Update campaign raised amount
      if (data.campaignId) {
        const campaign = this.campaigns.get(data.campaignId);
        if (campaign) {
          campaign.raised += data.amount;
          campaign.updatedAt = new Date();
        }
      }
    }, 2000);
    
    return { data: newDonation, success: true, message: 'Donation processing started' };
  }

  async updateDonationStatus(data: UpdateDonationDTO): Promise<DonationResponse> {
    await this.delay();
    
    const donation = this.donations.get(data.id);
    if (!donation) {
      throw new RepositoryError(`Donation with id ${data.id} not found`, 'NOT_FOUND');
    }
    
    const updatedDonation = {
      ...donation,
      ...data,
      updatedAt: new Date()
    };
    
    this.donations.set(data.id, updatedDonation);
    return { data: updatedDonation, success: true, message: 'Donation updated successfully' };
  }

  async getDonation(id: string): Promise<DonationResponse> {
    await this.delay();
    
    const donation = this.donations.get(id);
    if (!donation) {
      throw new RepositoryError(`Donation with id ${id} not found`, 'NOT_FOUND');
    }
    
    return { data: donation, success: true };
  }

  // Payment method operations
  async getUserPaymentMethods(userId: string): Promise<PaymentMethodListResponse> {
    await this.delay();
    
    const methods = Array.from(this.paymentMethods.values())
      .filter(m => m.userId === userId);
    
    return {
      data: methods,
      success: true
    };
  }

  async addPaymentMethod(userId: string, data: CreatePaymentMethodDTO): Promise<PaymentMethodResponse> {
    await this.delay();
    
    const newMethod: PaymentMethod = {
      id: String(this.nextPaymentMethodId++),
      userId,
      type: data.type,
      stripePaymentMethodId: data.stripePaymentMethodId,
      lastFour: data.lastFour,
      brand: data.brand,
      bankName: data.bankName,
      expiryMonth: data.expiryMonth || 0,
      expiryYear: data.expiryYear || 0,
      isDefault: data.isDefault || false,
      createdAt: new Date()
    };
    
    // If this is the first payment method or marked as default, set it as default
    const userMethods = Array.from(this.paymentMethods.values())
      .filter(m => m.userId === userId);
    
    if (userMethods.length === 0 || newMethod.isDefault) {
      userMethods.forEach(m => m.isDefault = false);
      newMethod.isDefault = true;
    }
    
    this.paymentMethods.set(newMethod.id, newMethod);
    return { data: newMethod, success: true, message: 'Payment method added successfully' };
  }

  async removePaymentMethod(id: string): Promise<{ success: boolean; message?: string }> {
    await this.delay();
    
    if (!this.paymentMethods.has(id)) {
      throw new RepositoryError(`Payment method with id ${id} not found`, 'NOT_FOUND');
    }
    
    this.paymentMethods.delete(id);
    return { success: true, message: 'Payment method removed successfully' };
  }

  async setDefaultPaymentMethod(userId: string, paymentMethodId: string): Promise<PaymentMethodResponse> {
    await this.delay();
    
    const method = this.paymentMethods.get(paymentMethodId);
    if (!method) {
      throw new RepositoryError(`Payment method with id ${paymentMethodId} not found`, 'NOT_FOUND');
    }
    
    if (method.userId !== userId) {
      throw new RepositoryError('Unauthorized access to payment method', 'UNAUTHORIZED');
    }
    
    // Set all user's methods to non-default
    Array.from(this.paymentMethods.values())
      .filter(m => m.userId === userId)
      .forEach(m => m.isDefault = false);
    
    // Set the specified method as default
    method.isDefault = true;
    
    return { data: method, success: true, message: 'Default payment method updated' };
  }

  // Metrics operations
  async getUserDonorMetrics(userId: string): Promise<DonorMetricsResponse> {
    await this.delay();
    
    const userDonations = Array.from(this.donations.values())
      .filter(d => d.userId === userId && d.status === 'completed');
    
    const totalDonated = userDonations.reduce((sum, d) => sum + d.amount, 0);
    const donationCount = userDonations.length;
    const recurringDonations = userDonations.filter(d => d.type === 'recurring').length;
    const averageDonation = donationCount > 0 ? totalDonated / donationCount : 0;
    
    const sortedDonations = [...userDonations].sort((a, b) => 
      a.createdAt.getTime() - b.createdAt.getTime()
    );
    
    const firstDonation = sortedDonations[0];
    const lastDonation = sortedDonations[sortedDonations.length - 1];
    
    const currentYear = new Date().getFullYear();
    const thisYearDonations = userDonations.filter(d => 
      d.createdAt.getFullYear() === currentYear
    );
    const totalThisYear = thisYearDonations.reduce((sum, d) => sum + d.amount, 0);
    
    const metrics: DonorMetrics = {
      totalLifetime: totalDonated,
      totalThisYear,
      totalDonated,
      averageDonation,
      donationCount,
      recurringDonations,
      firstDonationDate: firstDonation?.createdAt,
      lastDonationDate: lastDonation?.createdAt.toISOString().split('T')[0] || null
    };
    
    return { data: metrics, success: true };
  }

  async getCampaignMetrics(campaignId: string): Promise<{ raised: number; donorCount: number; averageDonation: number }> {
    await this.delay();
    
    const campaign = this.campaigns.get(campaignId);
    if (!campaign) {
      throw new RepositoryError(`Campaign with id ${campaignId} not found`, 'NOT_FOUND');
    }
    
    const campaignDonations = Array.from(this.donations.values())
      .filter(d => d.campaignId === campaignId && d.status === 'completed');
    
    const uniqueDonors = new Set(campaignDonations.map(d => d.userId));
    const raised = campaignDonations.reduce((sum, d) => sum + d.amount, 0);
    const averageDonation = campaignDonations.length > 0 ? raised / campaignDonations.length : 0;
    
    return {
      raised,
      donorCount: uniqueDonors.size,
      averageDonation
    };
  }
}