export interface Newsletter {
  id: string;
  name: string;
  subject: string;
  previewText?: string;
  fromName: string;
  fromEmail: string;
  replyTo: string;
  status: 'draft' | 'scheduled' | 'sending' | 'sent' | 'failed';
  scheduledAt?: string;
  sentAt?: string;
  content: ContentBlock[];
  template: string;
  recipientCount?: number;
  settings?: NewsletterSettings;
  stats?: CampaignStats;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  mailchimpCampaignId?: string;
}

export interface ContentBlock {
  id: string;
  type: 'text' | 'image' | 'button' | 'divider' | 'spacer' | 'social' | 'html';
  content: string;
  settings?: {
    align?: 'left' | 'center' | 'right';
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
    alt?: string;
    href?: string;
    variant?: string;
    [key: string]: any;
  };
}

export interface NewsletterSettings {
  trackOpens: boolean;
  trackClicks: boolean;
  googleAnalytics: boolean;
  autoFooter: boolean;
  inlineCss: boolean;
}

export interface NewsletterTemplate {
  id: string;
  name: string;
  description: string;
  thumbnail?: string;
  html?: string;
  sections?: TemplateSection[];
}

export interface TemplateSection {
  id: string;
  name: string;
  type: string;
  editable: boolean;
  content: string;
}

export interface Subscriber {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  status: 'subscribed' | 'unsubscribed' | 'cleaned' | 'pending';
  tags?: string[];
  segments?: string[];
  subscribedAt?: string;
  unsubscribedAt?: string;
  source?: string;
  mailchimpId?: string;
  mergeFields?: Record<string, any>;
  stats?: {
    avgOpenRate: number;
    avgClickRate: number;
    totalSent: number;
    totalOpened: number;
    totalClicked: number;
  };
}

export interface SubscriberSegment {
  id: string;
  name: string;
  description?: string;
  conditions?: SegmentCondition[];
  subscriberCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface SegmentCondition {
  field: string;
  operator: 'equals' | 'contains' | 'greater_than' | 'less_than' | 'is_empty' | 'is_not_empty';
  value?: any;
}

export interface CampaignStats {
  totalSent: number;
  delivered: number;
  bounced: number;
  opened: number;
  clicked: number;
  unsubscribed: number;
  complaints: number;
  openRate: number;
  clickRate: number;
  bounceRate: number;
  deliveryRate: number;
  uniqueOpens: number;
  uniqueClicks: number;
  totalClicks: number;
  averageOpenTime?: string;
  topLinks?: LinkStats[];
  deviceStats?: {
    desktop: number;
    mobile: number;
    tablet: number;
  };
  clientStats?: {
    gmail: number;
    outlook: number;
    apple: number;
    other: number;
  };
  hourlyActivity?: HourlyActivity[];
  growth?: {
    subscribers: number;
    engagement: number;
    clickThrough: number;
  };
}

export interface LinkStats {
  url: string;
  clicks: number;
  percentage: number;
  uniqueClicks?: number;
}

export interface HourlyActivity {
  hour: number;
  opens: number;
  clicks: number;
}

export interface SubscriberActivity {
  subscriberId: string;
  email: string;
  name?: string;
  actions: ActivityAction[];
}

export interface ActivityAction {
  type: 'open' | 'click' | 'bounce' | 'unsubscribe' | 'complaint';
  timestamp: string;
  details?: {
    url?: string;
    bounceType?: string;
    complaintType?: string;
  };
}

export interface MailchimpSettings {
  apiKey: string;
  serverPrefix: string;
  listId: string;
  fromName: string;
  fromEmail: string;
  replyToEmail: string;
  enableDoubleOptIn: boolean;
  enableWelcomeEmail: boolean;
  syncSubscribers: boolean;
  syncFrequency: 'realtime' | 'hourly' | 'daily' | 'weekly';
  enableWebhooks: boolean;
  trackOpens: boolean;
  trackClicks: boolean;
  enableGoogleAnalytics: boolean;
  googleAnalyticsCampaign?: string;
  enableEcommerce: boolean;
  defaultTags?: string[];
  defaultSegments?: string[];
}

export interface MailchimpAccountInfo {
  accountId: string;
  accountName: string;
  email: string;
  planType: string;
  totalSubscribers: number;
  monthlyEmailLimit?: number;
  industryType?: string;
  createdAt: string;
}

export interface MailchimpList {
  id: string;
  name: string;
  stats: {
    member_count: number;
    unsubscribe_count: number;
    cleaned_count: number;
    campaign_count: number;
    avg_open_rate: number;
    avg_click_rate: number;
  };
}

export interface MailchimpWebhook {
  id: string;
  url: string;
  events: string[];
  active: boolean;
  sources?: string[];
}