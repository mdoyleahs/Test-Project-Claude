import { loadStripe, Stripe } from '@stripe/stripe-js';
import { 
  StripeConfig, 
  StripeCustomer, 
  StripePaymentIntent, 
  StripeSubscription,
  StripeDonation,
  StripeEventTicket 
} from './stripe-types';

export class StripeClient {
  private stripe: Stripe | null = null;
  private config: StripeConfig;

  constructor(config: StripeConfig) {
    this.config = config;
  }

  async initialize(): Promise<void> {
    if (!this.config.publishableKey) {
      throw new Error('Stripe publishable key is required');
    }
    this.stripe = await loadStripe(this.config.publishableKey);
    if (!this.stripe) {
      throw new Error('Failed to initialize Stripe');
    }
  }

  async createPaymentIntent(amount: number, currency: string = 'usd', metadata?: Record<string, string>): Promise<StripePaymentIntent> {
    const response = await fetch('/api/stripe/create-payment-intent', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount,
        currency,
        metadata,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to create payment intent');
    }

    return response.json();
  }

  async createDonation(donation: StripeDonation): Promise<StripePaymentIntent | StripeSubscription> {
    const endpoint = donation.recurring 
      ? '/api/stripe/create-subscription' 
      : '/api/stripe/create-donation';

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(donation),
    });

    if (!response.ok) {
      throw new Error('Failed to create donation');
    }

    return response.json();
  }

  async createEventTicketPurchase(ticket: StripeEventTicket): Promise<StripePaymentIntent> {
    const response = await fetch('/api/stripe/create-ticket-purchase', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(ticket),
    });

    if (!response.ok) {
      throw new Error('Failed to create ticket purchase');
    }

    return response.json();
  }

  async confirmPayment(clientSecret: string, paymentMethod: any): Promise<any> {
    if (!this.stripe) {
      throw new Error('Stripe not initialized');
    }

    const result = await this.stripe.confirmCardPayment(clientSecret, {
      payment_method: paymentMethod,
    });

    if (result.error) {
      throw new Error(result.error.message);
    }

    return result.paymentIntent;
  }

  async createCustomer(email: string, name?: string, metadata?: Record<string, string>): Promise<StripeCustomer> {
    const response = await fetch('/api/stripe/create-customer', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        name,
        metadata,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to create customer');
    }

    return response.json();
  }

  async cancelSubscription(subscriptionId: string): Promise<StripeSubscription> {
    const response = await fetch(`/api/stripe/cancel-subscription/${subscriptionId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to cancel subscription');
    }

    return response.json();
  }

  async updateSubscription(subscriptionId: string, updates: Partial<StripeSubscription>): Promise<StripeSubscription> {
    const response = await fetch(`/api/stripe/update-subscription/${subscriptionId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updates),
    });

    if (!response.ok) {
      throw new Error('Failed to update subscription');
    }

    return response.json();
  }

  async getCustomerPortalUrl(customerId: string): Promise<string> {
    const response = await fetch('/api/stripe/create-portal-session', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        customerId,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to create portal session');
    }

    const { url } = await response.json();
    return url;
  }

  getStripeInstance(): Stripe | null {
    return this.stripe;
  }
}

let stripeClientInstance: StripeClient | null = null;

export function getStripeClient(config?: StripeConfig): StripeClient {
  if (!stripeClientInstance && config) {
    stripeClientInstance = new StripeClient(config);
  }
  
  if (!stripeClientInstance) {
    throw new Error('Stripe client not initialized. Please provide configuration.');
  }
  
  return stripeClientInstance;
}

export async function initializeStripe(config: StripeConfig): Promise<StripeClient> {
  const client = getStripeClient(config);
  await client.initialize();
  return client;
}