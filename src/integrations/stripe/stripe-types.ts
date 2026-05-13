export interface StripeConfig {
  publishableKey: string;
  secretKey: string;
  webhookSecret?: string;
  apiVersion: string;
}

export interface StripeCustomer {
  id: string;
  email: string;
  name?: string;
  phone?: string;
  metadata?: Record<string, string>;
}

export interface StripePaymentIntent {
  id: string;
  amount: number;
  currency: string;
  status: 'requires_payment_method' | 'requires_confirmation' | 'requires_action' | 'processing' | 'requires_capture' | 'canceled' | 'succeeded';
  customer?: string;
  description?: string;
  metadata?: Record<string, string>;
}

export interface StripeSubscription {
  id: string;
  customer: string;
  status: 'incomplete' | 'incomplete_expired' | 'trialing' | 'active' | 'past_due' | 'canceled' | 'unpaid';
  current_period_start: number;
  current_period_end: number;
  items: {
    data: Array<{
      id: string;
      price: {
        id: string;
        unit_amount: number;
        currency: string;
        recurring?: {
          interval: 'day' | 'week' | 'month' | 'year';
          interval_count: number;
        };
      };
    }>;
  };
}

export interface StripePrice {
  id: string;
  unit_amount: number;
  currency: string;
  recurring?: {
    interval: 'day' | 'week' | 'month' | 'year';
    interval_count: number;
  };
  product: string;
}

export interface StripeProduct {
  id: string;
  name: string;
  description?: string;
  active: boolean;
  metadata?: Record<string, string>;
}

export interface StripeCharge {
  id: string;
  amount: number;
  amount_refunded: number;
  currency: string;
  customer?: string;
  description?: string;
  status: 'succeeded' | 'pending' | 'failed';
  created: number;
  metadata?: Record<string, string>;
}

export interface StripeRefund {
  id: string;
  amount: number;
  charge: string;
  currency: string;
  reason?: 'duplicate' | 'fraudulent' | 'requested_by_customer';
  status: 'pending' | 'succeeded' | 'failed' | 'canceled';
  created: number;
}

export interface StripeWebhookEvent {
  id: string;
  type: string;
  created: number;
  data: {
    object: any;
    previous_attributes?: any;
  };
}

export interface StripeDonation {
  amount: number;
  currency: string;
  recurring: boolean;
  interval?: 'month' | 'year';
  donorEmail: string;
  donorName?: string;
  campaignId?: string;
  notes?: string;
  metadata?: Record<string, string>;
}

export interface StripeEventTicket {
  eventId: string;
  eventName: string;
  ticketType: string;
  price: number;
  quantity: number;
  attendeeEmail: string;
  attendeeName: string;
  metadata?: Record<string, string>;
}