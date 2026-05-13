export interface OrganizationSettings {
  id?: string;
  name: string;
  logo?: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor?: string;
  fontFamily: string;
  headingFontFamily?: string;
  timezone: string;
  dateFormat: string;
  timeFormat: string;
  currency: string;
  language: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    zip?: string;
    country?: string;
  };
  phone?: string;
  email?: string;
  website?: string;
  socialMedia?: {
    facebook?: string;
    twitter?: string;
    instagram?: string;
    youtube?: string;
    linkedin?: string;
  };
}

export interface CommunicationSettings {
  id?: string;
  emailProvider: 'smtp' | 'sendgrid' | 'mailgun' | 'ses' | 'postmark';
  emailConfig?: {
    host?: string;
    port?: number;
    secure?: boolean;
    username?: string;
    apiKey?: string;
    fromEmail?: string;
    fromName?: string;
    replyToEmail?: string;
  };
  smsProvider?: 'twilio' | 'nexmo' | 'plivo' | 'sns';
  smsConfig?: {
    accountSid?: string;
    authToken?: string;
    fromNumber?: string;
    apiKey?: string;
    apiSecret?: string;
  };
  pushNotifications: boolean;
  emailNotifications: boolean;
  smsNotifications: boolean;
  notificationPreferences?: {
    newDonation: boolean;
    newVolunteer: boolean;
    eventReminder: boolean;
    pantryBooking: boolean;
    missionSignup: boolean;
    systemAlerts: boolean;
  };
}

export type IntegrationType = 'gmail' | 'google-calendar' | 'mailchimp' | 'quickbooks' | 'stripe' | 'paypal' | 'slack' | 'microsoft-teams';

export interface BaseIntegration {
  id: string;
  type: IntegrationType;
  name: string;
  enabled: boolean;
  status: 'connected' | 'disconnected' | 'error' | 'pending';
  lastSync?: Date;
  syncFrequency?: 'realtime' | 'hourly' | 'daily' | 'weekly' | 'manual';
  error?: string;
}

export interface GmailIntegration extends BaseIntegration {
  type: 'gmail';
  config: {
    clientId?: string;
    clientSecret?: string;
    refreshToken?: string;
    accessToken?: string;
    email?: string;
    scopes?: string[];
    syncInbox?: boolean;
    syncSent?: boolean;
    syncDrafts?: boolean;
    autoCreateContacts?: boolean;
    labels?: string[];
  };
}

export interface GoogleCalendarIntegration extends BaseIntegration {
  type: 'google-calendar';
  config: {
    clientId?: string;
    clientSecret?: string;
    refreshToken?: string;
    accessToken?: string;
    calendarId?: string;
    syncEvents?: boolean;
    syncMeetings?: boolean;
    createEventOnBooking?: boolean;
    defaultEventDuration?: number;
    defaultReminders?: {
      method: 'email' | 'popup';
      minutes: number;
    }[];
    calendars?: {
      id: string;
      name: string;
      color?: string;
      selected: boolean;
    }[];
  };
}

export interface MailchimpIntegration extends BaseIntegration {
  type: 'mailchimp';
  config: {
    apiKey?: string;
    serverPrefix?: string;
    listId?: string;
    audienceId?: string;
    syncContacts?: boolean;
    syncDonors?: boolean;
    syncVolunteers?: boolean;
    createSegments?: boolean;
    autoAddNewUsers?: boolean;
    tags?: string[];
    mergeFields?: {
      fieldName: string;
      mergeTag: string;
    }[];
    campaigns?: {
      id: string;
      name: string;
      status: string;
    }[];
  };
}

export interface QuickBooksIntegration extends BaseIntegration {
  type: 'quickbooks';
  config: {
    clientId?: string;
    clientSecret?: string;
    refreshToken?: string;
    accessToken?: string;
    companyId?: string;
    syncDonations?: boolean;
    syncExpenses?: boolean;
    syncInvoices?: boolean;
    defaultAccount?: string;
  };
}

export interface StripeIntegration extends BaseIntegration {
  type: 'stripe';
  config: {
    publishableKey?: string;
    secretKey?: string;
    webhookSecret?: string;
    enableDonations?: boolean;
    enableRecurring?: boolean;
    enableEventTickets?: boolean;
  };
}

export interface PayPalIntegration extends BaseIntegration {
  type: 'paypal';
  config: {
    clientId?: string;
    clientSecret?: string;
    mode: 'sandbox' | 'production';
    enableDonations?: boolean;
    enableRecurring?: boolean;
  };
}

export interface SlackIntegration extends BaseIntegration {
  type: 'slack';
  config: {
    botToken?: string;
    appToken?: string;
    signingSecret?: string;
    channel?: string;
    notifyDonations?: boolean;
    notifyEvents?: boolean;
    notifyVolunteers?: boolean;
  };
}

export interface MicrosoftTeamsIntegration extends BaseIntegration {
  type: 'microsoft-teams';
  config: {
    tenantId?: string;
    clientId?: string;
    clientSecret?: string;
    webhookUrl?: string;
    notifyDonations?: boolean;
    notifyEvents?: boolean;
    notifyVolunteers?: boolean;
  };
}

export type Integration = 
  | GmailIntegration 
  | GoogleCalendarIntegration 
  | MailchimpIntegration 
  | QuickBooksIntegration 
  | StripeIntegration 
  | PayPalIntegration 
  | SlackIntegration 
  | MicrosoftTeamsIntegration;

export interface IntegrationSettings {
  id?: string;
  integrations: Integration[];
}

export interface IntegrationCategory {
  name: string;
  description: string;
  integrations: IntegrationType[];
}

export const INTEGRATION_CATEGORIES: IntegrationCategory[] = [
  {
    name: 'Email & Communication',
    description: 'Connect email and messaging services',
    integrations: ['gmail', 'mailchimp', 'slack', 'microsoft-teams'],
  },
  {
    name: 'Calendar & Scheduling',
    description: 'Sync events and appointments',
    integrations: ['google-calendar'],
  },
  {
    name: 'Payment Processing',
    description: 'Accept donations and payments',
    integrations: ['stripe', 'paypal'],
  },
  {
    name: 'Accounting',
    description: 'Sync financial data',
    integrations: ['quickbooks'],
  },
];

export const INTEGRATION_DETAILS: Record<IntegrationType, { name: string; description: string; icon?: string }> = {
  'gmail': {
    name: 'Gmail',
    description: 'Sync emails and contacts with Gmail',
  },
  'google-calendar': {
    name: 'Google Calendar',
    description: 'Sync events and meetings with Google Calendar',
  },
  'mailchimp': {
    name: 'Mailchimp',
    description: 'Manage email campaigns and newsletters',
  },
  'quickbooks': {
    name: 'QuickBooks',
    description: 'Sync donations and expenses with QuickBooks',
  },
  'stripe': {
    name: 'Stripe',
    description: 'Accept online donations and payments',
  },
  'paypal': {
    name: 'PayPal',
    description: 'Accept donations via PayPal',
  },
  'slack': {
    name: 'Slack',
    description: 'Send notifications to Slack channels',
  },
  'microsoft-teams': {
    name: 'Microsoft Teams',
    description: 'Send notifications to Teams channels',
  },
};

export interface SecuritySettings {
  id?: string;
  twoFactorAuth: boolean;
  sessionTimeout: number;
  passwordPolicy: {
    minLength: number;
    requireUppercase: boolean;
    requireLowercase: boolean;
    requireNumbers: boolean;
    requireSpecialChars: boolean;
    expirationDays?: number;
  };
  loginAttempts: number;
  lockoutDuration: number;
  ipWhitelist?: string[];
  ipBlacklist?: string[];
}

export interface FeatureFlags {
  id?: string;
  donations: boolean;
  events: boolean;
  volunteers: boolean;
  pantry: boolean;
  missions: boolean;
  newsletter: boolean;
  groups: boolean;
  messaging: boolean;
  reports: boolean;
  analytics: boolean;
}

export interface AppSettings {
  organization: OrganizationSettings;
  communication: CommunicationSettings;
  integrations: IntegrationSettings;
  security: SecuritySettings;
  features: FeatureFlags;
  customFields?: Record<string, any>;
  updatedAt?: Date;
  updatedBy?: string;
}

export type SettingsTab = 'organization' | 'communication' | 'integrations' | 'security' | 'features';

export const DEFAULT_APP_SETTINGS: AppSettings = {
  organization: {
    name: 'Organization Name',
    primaryColor: '#3B82F6',
    secondaryColor: '#10B981',
    fontFamily: 'Inter, system-ui, sans-serif',
    timezone: 'America/New_York',
    dateFormat: 'MM/DD/YYYY',
    timeFormat: '12h',
    currency: 'USD',
    language: 'en',
  },
  communication: {
    emailProvider: 'smtp',
    pushNotifications: false,
    emailNotifications: true,
    smsNotifications: false,
    notificationPreferences: {
      newDonation: true,
      newVolunteer: true,
      eventReminder: true,
      pantryBooking: true,
      missionSignup: true,
      systemAlerts: true,
    },
  },
  integrations: {
    integrations: [],
  },
  security: {
    twoFactorAuth: false,
    sessionTimeout: 30,
    passwordPolicy: {
      minLength: 8,
      requireUppercase: true,
      requireLowercase: true,
      requireNumbers: true,
      requireSpecialChars: false,
    },
    loginAttempts: 5,
    lockoutDuration: 15,
  },
  features: {
    donations: true,
    events: true,
    volunteers: true,
    pantry: true,
    missions: true,
    newsletter: true,
    groups: true,
    messaging: true,
    reports: true,
    analytics: true,
  },
};