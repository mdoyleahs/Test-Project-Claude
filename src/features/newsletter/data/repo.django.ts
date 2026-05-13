import { NewsletterRepository } from './repo.interface';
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
} from '../types';
import { getAuthHeaders, apiUrl } from '@/shared/utils/apiConfig';

class DjangoNewsletterRepository implements NewsletterRepository {
  private apiUrl = apiUrl;

  // Newsletter CRUD operations
  async getNewsletters(): Promise<Newsletter[]> {
    const response = await fetch(`${this.apiUrl}/api/newsletters/`, {
      method: 'GET',
      headers: await getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch newsletters: ${response.statusText}`);
    }

    return await response.json();
  }

  async getNewsletter(id: string): Promise<Newsletter> {
    const response = await fetch(`${this.apiUrl}/api/newsletters/${id}/`, {
      method: 'GET',
      headers: await getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch newsletter: ${response.statusText}`);
    }

    return await response.json();
  }

  async createNewsletter(newsletter: Partial<Newsletter>): Promise<Newsletter> {
    const response = await fetch(`${this.apiUrl}/api/newsletters/`, {
      method: 'POST',
      headers: await getAuthHeaders(),
      body: JSON.stringify(newsletter),
    });

    if (!response.ok) {
      throw new Error(`Failed to create newsletter: ${response.statusText}`);
    }

    return await response.json();
  }

  async updateNewsletter(id: string, updates: Partial<Newsletter>): Promise<Newsletter> {
    const response = await fetch(`${this.apiUrl}/api/newsletters/${id}/`, {
      method: 'PATCH',
      headers: await getAuthHeaders(),
      body: JSON.stringify(updates),
    });

    if (!response.ok) {
      throw new Error(`Failed to update newsletter: ${response.statusText}`);
    }

    return await response.json();
  }

  async deleteNewsletter(id: string): Promise<void> {
    const response = await fetch(`${this.apiUrl}/api/newsletters/${id}/`, {
      method: 'DELETE',
      headers: await getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to delete newsletter: ${response.statusText}`);
    }
  }

  async duplicateNewsletter(id: string): Promise<Newsletter> {
    const response = await fetch(`${this.apiUrl}/api/newsletters/${id}/duplicate/`, {
      method: 'POST',
      headers: await getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to duplicate newsletter: ${response.statusText}`);
    }

    return await response.json();
  }

  async sendNewsletter(id: string): Promise<void> {
    const response = await fetch(`${this.apiUrl}/api/newsletters/${id}/send/`, {
      method: 'POST',
      headers: await getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to send newsletter: ${response.statusText}`);
    }
  }

  async scheduleNewsletter(id: string, scheduledAt: Date): Promise<void> {
    const response = await fetch(`${this.apiUrl}/api/newsletters/${id}/schedule/`, {
      method: 'POST',
      headers: await getAuthHeaders(),
      body: JSON.stringify({ scheduled_at: scheduledAt.toISOString() }),
    });

    if (!response.ok) {
      throw new Error(`Failed to schedule newsletter: ${response.statusText}`);
    }
  }

  async sendTestEmail(id: string, emails: string[]): Promise<void> {
    const response = await fetch(`${this.apiUrl}/api/newsletters/${id}/test/`, {
      method: 'POST',
      headers: await getAuthHeaders(),
      body: JSON.stringify({ emails }),
    });

    if (!response.ok) {
      throw new Error(`Failed to send test email: ${response.statusText}`);
    }
  }

  // Subscriber operations
  async getSubscribers(): Promise<Subscriber[]> {
    const response = await fetch(`${this.apiUrl}/api/subscribers/`, {
      method: 'GET',
      headers: await getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch subscribers: ${response.statusText}`);
    }

    return await response.json();
  }

  async addSubscriber(subscriber: Partial<Subscriber>): Promise<Subscriber> {
    const response = await fetch(`${this.apiUrl}/api/subscribers/`, {
      method: 'POST',
      headers: await getAuthHeaders(),
      body: JSON.stringify(subscriber),
    });

    if (!response.ok) {
      throw new Error(`Failed to add subscriber: ${response.statusText}`);
    }

    return await response.json();
  }

  async updateSubscriber(id: string, updates: Partial<Subscriber>): Promise<Subscriber> {
    const response = await fetch(`${this.apiUrl}/api/subscribers/${id}/`, {
      method: 'PATCH',
      headers: await getAuthHeaders(),
      body: JSON.stringify(updates),
    });

    if (!response.ok) {
      throw new Error(`Failed to update subscriber: ${response.statusText}`);
    }

    return await response.json();
  }

  async deleteSubscriber(id: string): Promise<void> {
    const response = await fetch(`${this.apiUrl}/api/subscribers/${id}/`, {
      method: 'DELETE',
      headers: await getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to delete subscriber: ${response.statusText}`);
    }
  }

  async bulkDeleteSubscribers(ids: string[]): Promise<void> {
    const response = await fetch(`${this.apiUrl}/api/subscribers/bulk-delete/`, {
      method: 'POST',
      headers: await getAuthHeaders(),
      body: JSON.stringify({ ids }),
    });

    if (!response.ok) {
      throw new Error(`Failed to bulk delete subscribers: ${response.statusText}`);
    }
  }

  async bulkUnsubscribe(ids: string[]): Promise<void> {
    const response = await fetch(`${this.apiUrl}/api/subscribers/bulk-unsubscribe/`, {
      method: 'POST',
      headers: await getAuthHeaders(),
      body: JSON.stringify({ ids }),
    });

    if (!response.ok) {
      throw new Error(`Failed to bulk unsubscribe: ${response.statusText}`);
    }
  }

  async bulkResubscribe(ids: string[]): Promise<void> {
    const response = await fetch(`${this.apiUrl}/api/subscribers/bulk-resubscribe/`, {
      method: 'POST',
      headers: await getAuthHeaders(),
      body: JSON.stringify({ ids }),
    });

    if (!response.ok) {
      throw new Error(`Failed to bulk resubscribe: ${response.statusText}`);
    }
  }

  async importSubscribers(file: FormData): Promise<{ imported: number; failed: number }> {
    const response = await fetch(`${this.apiUrl}/api/subscribers/import/`, {
      method: 'POST',
      headers: {
        ...(await getAuthHeaders()),
        // Don't set Content-Type, let browser set it with boundary for FormData
      },
      body: file,
    });

    if (!response.ok) {
      throw new Error(`Failed to import subscribers: ${response.statusText}`);
    }

    return await response.json();
  }

  async exportSubscribers(): Promise<string> {
    const response = await fetch(`${this.apiUrl}/api/subscribers/export/`, {
      method: 'GET',
      headers: await getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to export subscribers: ${response.statusText}`);
    }

    return await response.text();
  }

  // Segments
  async getSegments(): Promise<SubscriberSegment[]> {
    const response = await fetch(`${this.apiUrl}/api/segments/`, {
      method: 'GET',
      headers: await getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch segments: ${response.statusText}`);
    }

    return await response.json();
  }

  async createSegment(segment: Partial<SubscriberSegment>): Promise<SubscriberSegment> {
    const response = await fetch(`${this.apiUrl}/api/segments/`, {
      method: 'POST',
      headers: await getAuthHeaders(),
      body: JSON.stringify(segment),
    });

    if (!response.ok) {
      throw new Error(`Failed to create segment: ${response.statusText}`);
    }

    return await response.json();
  }

  async updateSegment(id: string, updates: Partial<SubscriberSegment>): Promise<SubscriberSegment> {
    const response = await fetch(`${this.apiUrl}/api/segments/${id}/`, {
      method: 'PATCH',
      headers: await getAuthHeaders(),
      body: JSON.stringify(updates),
    });

    if (!response.ok) {
      throw new Error(`Failed to update segment: ${response.statusText}`);
    }

    return await response.json();
  }

  async deleteSegment(id: string): Promise<void> {
    const response = await fetch(`${this.apiUrl}/api/segments/${id}/`, {
      method: 'DELETE',
      headers: await getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to delete segment: ${response.statusText}`);
    }
  }

  // Analytics
  async getCampaignAnalytics(campaignId: string, dateRange?: string): Promise<CampaignStats> {
    const params = new URLSearchParams();
    if (dateRange) params.append('date_range', dateRange);

    const response = await fetch(`${this.apiUrl}/api/campaigns/${campaignId}/analytics?${params}`, {
      method: 'GET',
      headers: await getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch campaign analytics: ${response.statusText}`);
    }

    return await response.json();
  }

  async getSubscriberActivity(campaignId: string): Promise<SubscriberActivity[]> {
    const response = await fetch(`${this.apiUrl}/api/campaigns/${campaignId}/activity/`, {
      method: 'GET',
      headers: await getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch subscriber activity: ${response.statusText}`);
    }

    return await response.json();
  }

  async exportAnalyticsReport(campaignId: string, dateRange?: string): Promise<Blob> {
    const params = new URLSearchParams();
    if (dateRange) params.append('date_range', dateRange);

    const response = await fetch(`${this.apiUrl}/api/campaigns/${campaignId}/export?${params}`, {
      method: 'GET',
      headers: await getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to export analytics report: ${response.statusText}`);
    }

    return await response.blob();
  }

  // Mailchimp Integration
  async getMailchimpSettings(): Promise<MailchimpSettings | null> {
    const response = await fetch(`${this.apiUrl}/api/mailchimp/settings/`, {
      method: 'GET',
      headers: await getAuthHeaders(),
    });

    if (response.status === 404) {
      return null;
    }

    if (!response.ok) {
      throw new Error(`Failed to fetch Mailchimp settings: ${response.statusText}`);
    }

    return await response.json();
  }

  async saveMailchimpSettings(settings: MailchimpSettings): Promise<void> {
    const response = await fetch(`${this.apiUrl}/api/mailchimp/settings/`, {
      method: 'POST',
      headers: await getAuthHeaders(),
      body: JSON.stringify(settings),
    });

    if (!response.ok) {
      throw new Error(`Failed to save Mailchimp settings: ${response.statusText}`);
    }
  }

  async testMailchimpConnection(apiKey: string, serverPrefix: string): Promise<{ success: boolean; message?: string }> {
    const response = await fetch(`${this.apiUrl}/api/mailchimp/test/`, {
      method: 'POST',
      headers: await getAuthHeaders(),
      body: JSON.stringify({ api_key: apiKey, server_prefix: serverPrefix }),
    });

    if (!response.ok) {
      throw new Error(`Failed to test Mailchimp connection: ${response.statusText}`);
    }

    return await response.json();
  }

  async getMailchimpAccountInfo(): Promise<MailchimpAccountInfo | null> {
    const response = await fetch(`${this.apiUrl}/api/mailchimp/account/`, {
      method: 'GET',
      headers: await getAuthHeaders(),
    });

    if (response.status === 404) {
      return null;
    }

    if (!response.ok) {
      throw new Error(`Failed to fetch Mailchimp account info: ${response.statusText}`);
    }

    return await response.json();
  }

  async getMailchimpLists(): Promise<MailchimpList[]> {
    const response = await fetch(`${this.apiUrl}/api/mailchimp/lists/`, {
      method: 'GET',
      headers: await getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch Mailchimp lists: ${response.statusText}`);
    }

    return await response.json();
  }

  async getMailchimpWebhooks(): Promise<MailchimpWebhook[]> {
    const response = await fetch(`${this.apiUrl}/api/mailchimp/webhooks/`, {
      method: 'GET',
      headers: await getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch Mailchimp webhooks: ${response.statusText}`);
    }

    return await response.json();
  }

  async syncMailchimpSubscribers(): Promise<{ synced: number; added: number; updated: number }> {
    const response = await fetch(`${this.apiUrl}/api/mailchimp/sync/`, {
      method: 'POST',
      headers: await getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to sync Mailchimp subscribers: ${response.statusText}`);
    }

    return await response.json();
  }
}

export const djangoNewsletterRepository = new DjangoNewsletterRepository();