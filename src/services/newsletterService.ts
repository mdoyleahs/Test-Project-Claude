import { getDataSource } from './config';
import { mockNewsletterServiceImpl } from './mockData/simpleServiceMocks';
import {
  Newsletter,
  Subscriber,
  SubscriberSegment,
  CampaignStats,
  SubscriberActivity,
  MailchimpSettings,
  MailchimpAccountInfo,
  MailchimpList,
  MailchimpWebhook,
} from '@/types/newsletter';

class NewsletterService {
  private mailchimpApiUrl = 'https://api.mailchimp.com/3.0';

  // Newsletter CRUD operations
  async getNewsletters(): Promise<Newsletter[]> {
    // Use mock data when configured
    if (getDataSource() === 'mock') {
      return await mockNewsletterServiceImpl.getNewsletters();
    }

    const { data, error } = await mockDb
      .from('newsletters')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async getNewsletter(id: string): Promise<Newsletter> {
    // Use mock data when configured
    if (getDataSource() === 'mock') {
      return await mockNewsletterServiceImpl.getNewsletterById(id);
    }

    const { data, error } = await mockDb
      .from('newsletters')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  }

  async createNewsletter(newsletter: Newsletter): Promise<Newsletter> {
    // Use mock data when configured
    if (getDataSource() === 'mock') {
      return await mockNewsletterServiceImpl.createNewsletter(newsletter);
    }

    const { data, error } = await mockDb
      .from('newsletters')
      .insert([newsletter])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async updateNewsletter(id: string, updates: Partial<Newsletter>): Promise<Newsletter> {
    const { data, error } = await mockDb
      .from('newsletters')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async deleteNewsletter(id: string): Promise<void> {
    const { error } = await mockDb
      .from('newsletters')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  async duplicateNewsletter(id: string): Promise<Newsletter> {
    const original = await this.getNewsletter(id);
    const duplicate = {
      ...original,
      id: undefined,
      name: `${original.name} (Copy)`,
      status: 'draft' as const,
      scheduledAt: undefined,
      sentAt: undefined,
      stats: undefined,
      mailchimpCampaignId: undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    return this.createNewsletter(duplicate as Newsletter);
  }

  async sendNewsletter(id: string): Promise<void> {
    const newsletter = await this.getNewsletter(id);
    const settings = await this.getMailchimpSettings();
    
    if (!settings?.apiKey) {
      throw new Error('Mailchimp not configured');
    }

    // Create Mailchimp campaign
    const campaign = await this.createMailchimpCampaign(newsletter, settings);
    
    // Send the campaign
    await this.sendMailchimpCampaign(campaign.id, settings);
    
    // Update newsletter status
    await this.updateNewsletter(id, {
      status: 'sent',
      sentAt: new Date().toISOString(),
      mailchimpCampaignId: campaign.id,
    });
  }

  async scheduleNewsletter(id: string, scheduledAt: Date): Promise<void> {
    await this.updateNewsletter(id, {
      status: 'scheduled',
      scheduledAt: scheduledAt.toISOString(),
    });
  }

  async sendTestEmail(id: string, emails: string[]): Promise<void> {
    const newsletter = await this.getNewsletter(id);
    const settings = await this.getMailchimpSettings();
    
    if (!settings?.apiKey) {
      throw new Error('Mailchimp not configured');
    }

    // Send test via Mailchimp
    await this.sendMailchimpTestEmail(newsletter, emails, settings);
  }

  // Subscriber operations
  async getSubscribers(): Promise<Subscriber[]> {
    const { data, error } = await mockDb
      .from('newsletter_subscribers')
      .select('*')
      .order('subscribed_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async addSubscriber(subscriber: Partial<Subscriber>): Promise<Subscriber> {
    const { data, error } = await mockDb
      .from('newsletter_subscribers')
      .insert([{
        ...subscriber,
        status: 'subscribed',
        subscribed_at: new Date().toISOString(),
      }])
      .select()
      .single();

    if (error) throw error;
    
    // Sync with Mailchimp if configured
    await this.syncSubscriberToMailchimp(data);
    
    return data;
  }

  async deleteSubscriber(id: string): Promise<void> {
    const { error } = await mockDb
      .from('newsletter_subscribers')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  async bulkDeleteSubscribers(ids: string[]): Promise<void> {
    const { error } = await mockDb
      .from('newsletter_subscribers')
      .delete()
      .in('id', ids);

    if (error) throw error;
  }

  async bulkUnsubscribe(ids: string[]): Promise<void> {
    const { error } = await mockDb
      .from('newsletter_subscribers')
      .update({ 
        status: 'unsubscribed',
        unsubscribed_at: new Date().toISOString(),
      })
      .in('id', ids);

    if (error) throw error;
  }

  async bulkResubscribe(ids: string[]): Promise<void> {
    const { error } = await mockDb
      .from('newsletter_subscribers')
      .update({ 
        status: 'subscribed',
        unsubscribed_at: null,
      })
      .in('id', ids);

    if (error) throw error;
  }

  async importSubscribers(file: FormData): Promise<{ imported: number; failed: number }> {
    // Parse CSV and import subscribers
    // This would need actual CSV parsing logic
    return { imported: 0, failed: 0 };
  }

  async exportSubscribers(): Promise<string> {
    const subscribers = await this.getSubscribers();
    
    // Convert to CSV
    const headers = ['Email', 'First Name', 'Last Name', 'Status', 'Subscribed At'];
    const rows = subscribers.map(s => [
      s.email,
      s.firstName || '',
      s.lastName || '',
      s.status,
      s.subscribedAt || '',
    ]);
    
    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    return csv;
  }

  // Segments
  async getSegments(): Promise<SubscriberSegment[]> {
    const { data, error } = await mockDb
      .from('newsletter_segments')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async createSegment(segment: Partial<SubscriberSegment>): Promise<SubscriberSegment> {
    const { data, error } = await mockDb
      .from('newsletter_segments')
      .insert([{
        ...segment,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Analytics
  async getCampaignAnalytics(campaignId: string, dateRange: string): Promise<CampaignStats> {
    // This would fetch from Mailchimp API
    const mockStats: CampaignStats = {
      totalSent: 1000,
      delivered: 980,
      bounced: 20,
      opened: 450,
      clicked: 120,
      unsubscribed: 5,
      complaints: 1,
      openRate: 45.9,
      clickRate: 12.2,
      bounceRate: 2.0,
      deliveryRate: 98.0,
      uniqueOpens: 400,
      uniqueClicks: 100,
      totalClicks: 250,
    };
    
    return mockStats;
  }

  async getSubscriberActivity(campaignId: string): Promise<SubscriberActivity[]> {
    // This would fetch from Mailchimp API
    return [];
  }

  async exportAnalyticsReport(campaignId: string, dateRange: string): Promise<Blob> {
    // Generate PDF report
    return new Blob(['Report data'], { type: 'application/pdf' });
  }

  // Mailchimp Integration
  async getMailchimpSettings(): Promise<MailchimpSettings | null> {
    const { data, error } = await mockDb
      .from('mailchimp_settings')
      .select('*')
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  }

  async saveMailchimpSettings(settings: MailchimpSettings): Promise<void> {
    const { error } = await mockDb
      .from('mailchimp_settings')
      .upsert([settings]);

    if (error) throw error;
  }

  async testMailchimpConnection(apiKey: string, serverPrefix: string): Promise<{ success: boolean; message?: string }> {
    try {
      const response = await fetch(`https://${serverPrefix}.api.mailchimp.com/3.0/ping`, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
        },
      });

      if (response.ok) {
        return { success: true };
      } else {
        return { success: false, message: 'Invalid API key or server prefix' };
      }
    } catch (error) {
      return { success: false, message: 'Connection failed' };
    }
  }

  async getMailchimpAccountInfo(): Promise<MailchimpAccountInfo | null> {
    const settings = await this.getMailchimpSettings();
    if (!settings?.apiKey) return null;

    // This would fetch from Mailchimp API
    return {
      accountId: '123',
      accountName: 'Kansas City Dream Center',
      email: 'info@kcdreamcenter.org',
      planType: 'Standard',
      totalSubscribers: 5432,
      monthlyEmailLimit: 50000,
      industryType: 'Non-Profit',
      createdAt: '2020-01-01',
    };
  }

  async getMailchimpLists(): Promise<MailchimpList[]> {
    const settings = await this.getMailchimpSettings();
    if (!settings?.apiKey) return [];

    // This would fetch from Mailchimp API
    return [
      {
        id: 'list1',
        name: 'Main Newsletter List',
        stats: {
          member_count: 5432,
          unsubscribe_count: 234,
          cleaned_count: 45,
          campaign_count: 67,
          avg_open_rate: 45.2,
          avg_click_rate: 12.8,
        },
      },
    ];
  }

  async getMailchimpWebhooks(): Promise<MailchimpWebhook[]> {
    const settings = await this.getMailchimpSettings();
    if (!settings?.apiKey) return [];

    // This would fetch from Mailchimp API
    return [];
  }

  async syncMailchimpSubscribers(): Promise<{ synced: number; added: number; updated: number }> {
    const settings = await this.getMailchimpSettings();
    if (!settings?.apiKey) throw new Error('Mailchimp not configured');

    // This would sync with Mailchimp API
    return { synced: 100, added: 10, updated: 90 };
  }

  private async syncSubscriberToMailchimp(subscriber: Subscriber): Promise<void> {
    const settings = await this.getMailchimpSettings();
    if (!settings?.apiKey || !settings.syncSubscribers) return;

    // This would sync to Mailchimp API
  }

  private async createMailchimpCampaign(newsletter: Newsletter, settings: MailchimpSettings): Promise<{ id: string }> {
    // This would create campaign via Mailchimp API
    return { id: 'campaign_123' };
  }

  private async sendMailchimpCampaign(campaignId: string, settings: MailchimpSettings): Promise<void> {
    // This would send campaign via Mailchimp API
  }

  private async sendMailchimpTestEmail(newsletter: Newsletter, emails: string[], settings: MailchimpSettings): Promise<void> {
    // This would send test email via Mailchimp API
  }
}

const newsletterService = new NewsletterService();
export { newsletterService };
export default newsletterService;