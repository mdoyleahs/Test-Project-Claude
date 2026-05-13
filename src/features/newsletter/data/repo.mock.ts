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
  ContentBlock,
} from '../types';

const generateId = () => Math.random().toString(36).substr(2, 9);

class MockNewsletterRepository implements NewsletterRepository {
  private newsletters: Newsletter[] = [
    {
      id: 'nl-1',
      name: 'Monthly Community Update',
      subject: 'KC Dream Center - January Updates',
      previewText: 'See what amazing things happened this month!',
      fromName: 'KC Dream Center',
      fromEmail: 'newsletter@kcdreamcenter.org',
      replyTo: 'info@kcdreamcenter.org',
      status: 'sent',
      sentAt: '2024-01-15T10:00:00Z',
      content: [
        {
          id: 'block-1',
          type: 'text',
          content: 'Dear Community Members,\n\nWe hope this newsletter finds you well. Here are the highlights from this month...',
          settings: { align: 'left' }
        },
        {
          id: 'block-2',
          type: 'image',
          content: 'https://example.com/image.jpg',
          settings: { alt: 'Community Event Photo', align: 'center' }
        }
      ],
      template: 'default',
      recipientCount: 1250,
      stats: {
        totalSent: 1250,
        delivered: 1230,
        bounced: 20,
        opened: 580,
        clicked: 145,
        unsubscribed: 5,
        complaints: 1,
        openRate: 47.2,
        clickRate: 11.8,
        bounceRate: 1.6,
        deliveryRate: 98.4,
        uniqueOpens: 520,
        uniqueClicks: 120,
        totalClicks: 320,
      },
      createdAt: '2024-01-10T08:00:00Z',
      updatedAt: '2024-01-15T10:00:00Z',
      createdBy: 'admin-1',
    },
    {
      id: 'nl-2',
      name: 'Volunteer Appreciation',
      subject: 'Thank You for Your Service!',
      previewText: 'Celebrating our amazing volunteers',
      fromName: 'KC Dream Center',
      fromEmail: 'newsletter@kcdreamcenter.org',
      replyTo: 'volunteer@kcdreamcenter.org',
      status: 'draft',
      content: [
        {
          id: 'block-3',
          type: 'text',
          content: 'To our dedicated volunteers,\n\nYour service makes a tremendous difference in our community...',
          settings: { align: 'center' }
        }
      ],
      template: 'volunteer',
      createdAt: '2024-02-01T09:00:00Z',
      updatedAt: '2024-02-05T14:30:00Z',
      createdBy: 'admin-1',
    }
  ];

  private subscribers: Subscriber[] = [
    {
      id: 'sub-1',
      email: 'john.doe@example.com',
      firstName: 'John',
      lastName: 'Doe',
      status: 'subscribed',
      tags: ['volunteer', 'donor'],
      segments: ['active-members'],
      subscribedAt: '2023-01-15T10:00:00Z',
      source: 'website',
      stats: {
        avgOpenRate: 65.5,
        avgClickRate: 22.3,
        totalSent: 24,
        totalOpened: 16,
        totalClicked: 5,
      }
    },
    {
      id: 'sub-2',
      email: 'jane.smith@example.com',
      firstName: 'Jane',
      lastName: 'Smith',
      status: 'subscribed',
      tags: ['partner'],
      segments: ['partners'],
      subscribedAt: '2023-03-20T14:30:00Z',
      source: 'event',
      stats: {
        avgOpenRate: 78.2,
        avgClickRate: 31.5,
        totalSent: 20,
        totalOpened: 16,
        totalClicked: 6,
      }
    },
    {
      id: 'sub-3',
      email: 'bob.wilson@example.com',
      firstName: 'Bob',
      lastName: 'Wilson',
      status: 'unsubscribed',
      unsubscribedAt: '2024-01-01T09:00:00Z',
      subscribedAt: '2022-05-10T11:00:00Z',
      source: 'import',
    }
  ];

  private segments: SubscriberSegment[] = [
    {
      id: 'seg-1',
      name: 'Active Volunteers',
      description: 'Subscribers who have volunteered in the last 90 days',
      conditions: [
        { field: 'tags', operator: 'contains', value: 'volunteer' },
        { field: 'last_activity', operator: 'greater_than', value: '90_days_ago' }
      ],
      subscriberCount: 145,
      createdAt: '2023-06-01T10:00:00Z',
      updatedAt: '2023-12-15T14:00:00Z',
    },
    {
      id: 'seg-2',
      name: 'Monthly Donors',
      description: 'Recurring monthly donors',
      conditions: [
        { field: 'tags', operator: 'contains', value: 'monthly_donor' }
      ],
      subscriberCount: 78,
      createdAt: '2023-07-01T09:00:00Z',
      updatedAt: '2024-01-01T10:00:00Z',
    }
  ];

  private mailchimpSettings: MailchimpSettings | null = null;

  // Newsletter CRUD operations
  async getNewsletters(): Promise<Newsletter[]> {
    return Promise.resolve([...this.newsletters]);
  }

  async getNewsletter(id: string): Promise<Newsletter> {
    const newsletter = this.newsletters.find(n => n.id === id);
    if (!newsletter) throw new Error('Newsletter not found');
    return Promise.resolve({ ...newsletter });
  }

  async createNewsletter(data: Partial<Newsletter>): Promise<Newsletter> {
    const newsletter: Newsletter = {
      id: generateId(),
      name: data.name || 'New Newsletter',
      subject: data.subject || '',
      previewText: data.previewText,
      fromName: data.fromName || 'KC Dream Center',
      fromEmail: data.fromEmail || 'newsletter@kcdreamcenter.org',
      replyTo: data.replyTo || 'info@kcdreamcenter.org',
      status: 'draft',
      content: data.content || [],
      template: data.template || 'default',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: 'current-user',
      ...data,
    };
    this.newsletters.push(newsletter);
    return Promise.resolve({ ...newsletter });
  }

  async updateNewsletter(id: string, updates: Partial<Newsletter>): Promise<Newsletter> {
    const index = this.newsletters.findIndex(n => n.id === id);
    if (index === -1) throw new Error('Newsletter not found');

    this.newsletters[index] = {
      ...this.newsletters[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    return Promise.resolve({ ...this.newsletters[index] });
  }

  async deleteNewsletter(id: string): Promise<void> {
    const index = this.newsletters.findIndex(n => n.id === id);
    if (index === -1) throw new Error('Newsletter not found');
    this.newsletters.splice(index, 1);
    return Promise.resolve();
  }

  async duplicateNewsletter(id: string): Promise<Newsletter> {
    const original = await this.getNewsletter(id);
    return this.createNewsletter({
      ...original,
      id: undefined,
      name: `${original.name} (Copy)`,
      status: 'draft',
      scheduledAt: undefined,
      sentAt: undefined,
      stats: undefined,
      mailchimpCampaignId: undefined,
    });
  }

  async sendNewsletter(id: string): Promise<void> {
    await this.updateNewsletter(id, {
      status: 'sent',
      sentAt: new Date().toISOString(),
    });
  }

  async scheduleNewsletter(id: string, scheduledAt: Date): Promise<void> {
    await this.updateNewsletter(id, {
      status: 'scheduled',
      scheduledAt: scheduledAt.toISOString(),
    });
  }

  async sendTestEmail(id: string, emails: string[]): Promise<void> {
    console.log(`Sending test email for newsletter ${id} to:`, emails);
    return Promise.resolve();
  }

  // Subscriber operations
  async getSubscribers(): Promise<Subscriber[]> {
    return Promise.resolve([...this.subscribers]);
  }

  async addSubscriber(data: Partial<Subscriber>): Promise<Subscriber> {
    const subscriber: Subscriber = {
      id: generateId(),
      email: data.email || '',
      firstName: data.firstName,
      lastName: data.lastName,
      status: 'subscribed',
      subscribedAt: new Date().toISOString(),
      source: data.source || 'manual',
      ...data,
    };
    this.subscribers.push(subscriber);
    return Promise.resolve({ ...subscriber });
  }

  async updateSubscriber(id: string, updates: Partial<Subscriber>): Promise<Subscriber> {
    const index = this.subscribers.findIndex(s => s.id === id);
    if (index === -1) throw new Error('Subscriber not found');

    this.subscribers[index] = {
      ...this.subscribers[index],
      ...updates,
    };
    return Promise.resolve({ ...this.subscribers[index] });
  }

  async deleteSubscriber(id: string): Promise<void> {
    const index = this.subscribers.findIndex(s => s.id === id);
    if (index === -1) throw new Error('Subscriber not found');
    this.subscribers.splice(index, 1);
    return Promise.resolve();
  }

  async bulkDeleteSubscribers(ids: string[]): Promise<void> {
    this.subscribers = this.subscribers.filter(s => !ids.includes(s.id));
    return Promise.resolve();
  }

  async bulkUnsubscribe(ids: string[]): Promise<void> {
    ids.forEach(id => {
      const subscriber = this.subscribers.find(s => s.id === id);
      if (subscriber) {
        subscriber.status = 'unsubscribed';
        subscriber.unsubscribedAt = new Date().toISOString();
      }
    });
    return Promise.resolve();
  }

  async bulkResubscribe(ids: string[]): Promise<void> {
    ids.forEach(id => {
      const subscriber = this.subscribers.find(s => s.id === id);
      if (subscriber) {
        subscriber.status = 'subscribed';
        subscriber.unsubscribedAt = undefined;
      }
    });
    return Promise.resolve();
  }

  async importSubscribers(file: FormData): Promise<{ imported: number; failed: number }> {
    // Mock import - in reality would parse CSV
    return Promise.resolve({ imported: 10, failed: 2 });
  }

  async exportSubscribers(): Promise<string> {
    const headers = ['Email', 'First Name', 'Last Name', 'Status', 'Subscribed At'];
    const rows = this.subscribers.map(s => [
      s.email,
      s.firstName || '',
      s.lastName || '',
      s.status,
      s.subscribedAt || '',
    ]);

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    return Promise.resolve(csv);
  }

  // Segments
  async getSegments(): Promise<SubscriberSegment[]> {
    return Promise.resolve([...this.segments]);
  }

  async createSegment(data: Partial<SubscriberSegment>): Promise<SubscriberSegment> {
    const segment: SubscriberSegment = {
      id: generateId(),
      name: data.name || 'New Segment',
      description: data.description,
      conditions: data.conditions || [],
      subscriberCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...data,
    };
    this.segments.push(segment);
    return Promise.resolve({ ...segment });
  }

  async updateSegment(id: string, updates: Partial<SubscriberSegment>): Promise<SubscriberSegment> {
    const index = this.segments.findIndex(s => s.id === id);
    if (index === -1) throw new Error('Segment not found');

    this.segments[index] = {
      ...this.segments[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    return Promise.resolve({ ...this.segments[index] });
  }

  async deleteSegment(id: string): Promise<void> {
    const index = this.segments.findIndex(s => s.id === id);
    if (index === -1) throw new Error('Segment not found');
    this.segments.splice(index, 1);
    return Promise.resolve();
  }

  // Analytics
  async getCampaignAnalytics(campaignId: string, dateRange?: string): Promise<CampaignStats> {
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
      deviceStats: {
        desktop: 45,
        mobile: 50,
        tablet: 5,
      },
      clientStats: {
        gmail: 40,
        outlook: 30,
        apple: 20,
        other: 10,
      },
    };
    return Promise.resolve(mockStats);
  }

  async getSubscriberActivity(campaignId: string): Promise<SubscriberActivity[]> {
    const mockActivity: SubscriberActivity[] = [
      {
        subscriberId: 'sub-1',
        email: 'john.doe@example.com',
        name: 'John Doe',
        actions: [
          { type: 'open', timestamp: '2024-01-15T10:30:00Z' },
          { type: 'click', timestamp: '2024-01-15T10:32:00Z', details: { url: 'https://example.com/donate' } },
        ],
      },
      {
        subscriberId: 'sub-2',
        email: 'jane.smith@example.com',
        name: 'Jane Smith',
        actions: [
          { type: 'open', timestamp: '2024-01-15T11:00:00Z' },
          { type: 'open', timestamp: '2024-01-16T09:00:00Z' },
        ],
      },
    ];
    return Promise.resolve(mockActivity);
  }

  async exportAnalyticsReport(campaignId: string, dateRange?: string): Promise<Blob> {
    const reportContent = `Campaign Analytics Report\nCampaign ID: ${campaignId}\nDate Range: ${dateRange || 'All time'}`;
    return Promise.resolve(new Blob([reportContent], { type: 'application/pdf' }));
  }

  // Mailchimp Integration
  async getMailchimpSettings(): Promise<MailchimpSettings | null> {
    return Promise.resolve(this.mailchimpSettings);
  }

  async saveMailchimpSettings(settings: MailchimpSettings): Promise<void> {
    this.mailchimpSettings = settings;
    return Promise.resolve();
  }

  async testMailchimpConnection(apiKey: string, serverPrefix: string): Promise<{ success: boolean; message?: string }> {
    // Mock test - always successful in development
    return Promise.resolve({ success: true });
  }

  async getMailchimpAccountInfo(): Promise<MailchimpAccountInfo | null> {
    if (!this.mailchimpSettings) return Promise.resolve(null);

    return Promise.resolve({
      accountId: 'mock-account-123',
      accountName: 'Kansas City Dream Center',
      email: 'info@kcdreamcenter.org',
      planType: 'Standard',
      totalSubscribers: 5432,
      monthlyEmailLimit: 50000,
      industryType: 'Non-Profit',
      createdAt: '2020-01-01',
    });
  }

  async getMailchimpLists(): Promise<MailchimpList[]> {
    if (!this.mailchimpSettings) return Promise.resolve([]);

    return Promise.resolve([
      {
        id: 'list-1',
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
      {
        id: 'list-2',
        name: 'Volunteer List',
        stats: {
          member_count: 1234,
          unsubscribe_count: 56,
          cleaned_count: 12,
          campaign_count: 34,
          avg_open_rate: 52.3,
          avg_click_rate: 18.5,
        },
      },
    ]);
  }

  async getMailchimpWebhooks(): Promise<MailchimpWebhook[]> {
    if (!this.mailchimpSettings) return Promise.resolve([]);

    return Promise.resolve([
      {
        id: 'webhook-1',
        url: 'https://api.kcdreamcenter.org/webhooks/mailchimp',
        events: ['subscribe', 'unsubscribe', 'profile', 'email'],
        active: true,
        sources: ['api', 'admin', 'user'],
      },
    ]);
  }

  async syncMailchimpSubscribers(): Promise<{ synced: number; added: number; updated: number }> {
    return Promise.resolve({ synced: 100, added: 10, updated: 90 });
  }
}

export const mockNewsletterRepository = new MockNewsletterRepository();