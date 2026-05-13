import { DonationCampaign, DonationRecord, PaymentMethod, DonorMetrics } from '@/types/donations';
import { handleServiceError } from './index';
import { getDataSource } from './config';
import { mockDonationsServiceImpl } from './mockData/donationsServiceMock';

class DonationsService {
  // Campaign operations
  async getActiveCampaigns(): Promise<DonationCampaign[]> {
    // Use mock data when configured
    if (getDataSource() === 'mock') {
      return await mockDonationsServiceImpl.getActiveCampaigns();
    }

    try {
      const { data, error } = await mockDb
        .from('donation_campaigns')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      return data?.map(this.mapToDonationCampaign) || [];
    } catch (error) {
      throw new Error(handleServiceError(error));
    }
  }

  async getCampaignById(id: string): Promise<DonationCampaign | null> {
    // Use mock data when configured
    if (getDataSource() === 'mock') {
      return await mockDonationsServiceImpl.getCampaignById(id);
    }

    try {
      const { data, error } = await mockDb
        .from('donation_campaigns')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) {
        if (error.code === 'PGRST116') return null;
        throw error;
      }
      
      return data ? this.mapToDonationCampaign(data) : null;
    } catch (error) {
      throw new Error(handleServiceError(error));
    }
  }

  // Donation operations
  async getUserDonationHistory(userId: string): Promise<DonationRecord[]> {
    // Use mock data when configured
    if (getDataSource() === 'mock') {
      return await mockDonationsServiceImpl.getUserDonationHistory(userId);
    }

    try {
      const { data, error } = await mockDb
        .from('donations')
        .select(`
          *,
          donation_campaigns(name)
        `)
        .eq('donor_user_id', userId)
        .order('donated_at', { ascending: false });
      
      if (error) throw error;
      
      return data?.map(this.mapToDonationRecord) || [];
    } catch (error) {
      throw new Error(handleServiceError(error));
    }
  }

  async makeDonation(donation: Omit<DonationRecord, 'id' | 'date' | 'status'>): Promise<DonationRecord> {
    // Use mock data when configured
    if (getDataSource() === 'mock') {
      return await mockDonationsServiceImpl.makeDonation(donation);
    }

    try {
      const { data: { user } } = await { data: { user: null } };
      
      const { data, error } = await mockDb
        .from('donations')
        .insert({
          amount: donation.amount,
          campaign_id: donation.campaignId,
          is_recurring: donation.isRecurring,
          payment_method: donation.paymentMethod,
          status: 'completed',
          donor_user_id: user?.id
        })
        .select(`
          *,
          donation_campaigns(name)
        `)
        .single();
      
      if (error) throw error;
      
      return this.mapToDonationRecord(data);
    } catch (error) {
      throw new Error(handleServiceError(error));
    }
  }

  // Payment method operations
  async getUserPaymentMethods(userId: string): Promise<PaymentMethod[]> {
    // Use mock data when configured
    if (getDataSource() === 'mock') {
      return await mockDonationsServiceImpl.getUserPaymentMethods(userId);
    }

    try {
      // Note: Payment methods would typically be stored in Stripe/payment processor
      // This is a placeholder implementation
      const { data, error } = await mockDb
        .from('donor_payment_methods')
        .select('*')
        .eq('user_id', userId)
        .eq('is_active', true);
      
      if (error && error.code !== 'PGRST301') throw error;
      
      return data?.map(this.mapToPaymentMethod) || [];
    } catch (error) {
      throw new Error(handleServiceError(error));
    }
  }

  async addPaymentMethod(paymentMethod: Omit<PaymentMethod, 'id'>): Promise<PaymentMethod> {
    // Use mock data when configured
    if (getDataSource() === 'mock') {
      return await mockDonationsServiceImpl.addPaymentMethod(paymentMethod);
    }

    try {
      const { data: { user } } = await { data: { user: null } };
      
      const { data, error } = await mockDb
        .from('donor_payment_methods')
        .insert({
          user_id: user?.id,
          payment_type: paymentMethod.type,
          last_four: paymentMethod.lastFour,
          expiry_month: paymentMethod.expiryMonth,
          expiry_year: paymentMethod.expiryYear,
          bank_name: paymentMethod.bankName,
          is_default: paymentMethod.isDefault,
          is_active: true
        })
        .select()
        .single();
      
      if (error) throw error;
      
      return this.mapToPaymentMethod(data);
    } catch (error) {
      throw new Error(handleServiceError(error));
    }
  }

  async removePaymentMethod(id: string): Promise<boolean> {
    // Use mock data when configured
    if (getDataSource() === 'mock') {
      return await mockDonationsServiceImpl.removePaymentMethod(id);
    }

    try {
      const { data, error } = await mockDb
        .from('donor_payment_methods')
        .update({ is_active: false })
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      
      return !!data;
    } catch (error) {
      throw new Error(handleServiceError(error));
    }
  }

  // Metrics operations
  async getUserDonorMetrics(userId: string): Promise<DonorMetrics> {
    // Use mock data when configured
    if (getDataSource() === 'mock') {
      return await mockDonationsServiceImpl.getUserDonorMetrics(userId);
    }

    try {
      const { data, error } = await mockDb
        .from('donations')
        .select('*')
        .eq('donor_user_id', userId)
        .eq('status', 'completed');
      
      if (error) throw error;
      
      const donations = data || [];
      const totalDonated = donations.reduce((sum, d) => sum + (d.amount || 0), 0);
      const recurringDonations = donations.filter(d => d.is_recurring).length;
      const donationCount = donations.length;
      const averageDonation = donationCount > 0 ? totalDonated / donationCount : 0;
      const lastDonation = donations[0];
      
      return {
        totalDonated,
        recurringDonations,
        donationCount,
        averageDonation,
        lastDonationDate: lastDonation?.donated_at?.split('T')[0] || null
      };
    } catch (error) {
      throw new Error(handleServiceError(error));
    }
  }

  // Helper methods to map database records to TypeScript interfaces
  private mapToDonationCampaign(data: any): DonationCampaign {
    return {
      id: data.id,
      title: data.name,
      description: data.description,
      goal: data.goal_amount,
      raised: data.raised_amount || 0,
      endDate: data.end_date,
      isActive: data.is_active,
      imageUrl: data.image_url
    };
  }
  
  private mapToDonationRecord(data: any): DonationRecord {
    return {
      id: data.id,
      amount: data.amount,
      date: data.donated_at?.split('T')[0] || '',
      campaignId: data.campaign_id,
      campaignName: data.donation_campaigns?.name || '',
      isRecurring: data.is_recurring,
      status: data.status,
      paymentMethod: data.payment_method
    };
  }
  
  private mapToPaymentMethod(data: any): PaymentMethod {
    return {
      id: data.id,
      type: data.payment_type,
      lastFour: data.last_four,
      expiryMonth: data.expiry_month || 0,
      expiryYear: data.expiry_year || 0,
      bankName: data.bank_name,
      isDefault: data.is_default
    };
  }
}

export const donationsService = new DonationsService();