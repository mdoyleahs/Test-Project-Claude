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

export interface NewsletterRepository {
  // Newsletter CRUD operations
  getNewsletters(): Promise<Newsletter[]>;
  getNewsletter(id: string): Promise<Newsletter>;
  createNewsletter(newsletter: Partial<Newsletter>): Promise<Newsletter>;
  updateNewsletter(id: string, updates: Partial<Newsletter>): Promise<Newsletter>;
  deleteNewsletter(id: string): Promise<void>;
  duplicateNewsletter(id: string): Promise<Newsletter>;
  sendNewsletter(id: string): Promise<void>;
  scheduleNewsletter(id: string, scheduledAt: Date): Promise<void>;
  sendTestEmail(id: string, emails: string[]): Promise<void>;

  // Subscriber operations
  getSubscribers(): Promise<Subscriber[]>;
  addSubscriber(subscriber: Partial<Subscriber>): Promise<Subscriber>;
  updateSubscriber(id: string, updates: Partial<Subscriber>): Promise<Subscriber>;
  deleteSubscriber(id: string): Promise<void>;
  bulkDeleteSubscribers(ids: string[]): Promise<void>;
  bulkUnsubscribe(ids: string[]): Promise<void>;
  bulkResubscribe(ids: string[]): Promise<void>;
  importSubscribers(file: FormData): Promise<{ imported: number; failed: number }>;
  exportSubscribers(): Promise<string>;

  // Segments
  getSegments(): Promise<SubscriberSegment[]>;
  createSegment(segment: Partial<SubscriberSegment>): Promise<SubscriberSegment>;
  updateSegment(id: string, updates: Partial<SubscriberSegment>): Promise<SubscriberSegment>;
  deleteSegment(id: string): Promise<void>;

  // Analytics
  getCampaignAnalytics(campaignId: string, dateRange?: string): Promise<CampaignStats>;
  getSubscriberActivity(campaignId: string): Promise<SubscriberActivity[]>;
  exportAnalyticsReport(campaignId: string, dateRange?: string): Promise<Blob>;

  // Mailchimp Integration
  getMailchimpSettings(): Promise<MailchimpSettings | null>;
  saveMailchimpSettings(settings: MailchimpSettings): Promise<void>;
  testMailchimpConnection(apiKey: string, serverPrefix: string): Promise<{ success: boolean; message?: string }>;
  getMailchimpAccountInfo(): Promise<MailchimpAccountInfo | null>;
  getMailchimpLists(): Promise<MailchimpList[]>;
  getMailchimpWebhooks(): Promise<MailchimpWebhook[]>;
  syncMailchimpSubscribers(): Promise<{ synced: number; added: number; updated: number }>;
}