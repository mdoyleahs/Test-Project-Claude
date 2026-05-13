import { StripeWebhookEvent } from './stripe-types';

export enum StripeWebhookEventType {
  PAYMENT_INTENT_SUCCEEDED = 'payment_intent.succeeded',
  PAYMENT_INTENT_FAILED = 'payment_intent.payment_failed',
  CHARGE_SUCCEEDED = 'charge.succeeded',
  CHARGE_FAILED = 'charge.failed',
  CHARGE_REFUNDED = 'charge.refunded',
  CUSTOMER_CREATED = 'customer.created',
  CUSTOMER_UPDATED = 'customer.updated',
  CUSTOMER_DELETED = 'customer.deleted',
  SUBSCRIPTION_CREATED = 'customer.subscription.created',
  SUBSCRIPTION_UPDATED = 'customer.subscription.updated',
  SUBSCRIPTION_DELETED = 'customer.subscription.deleted',
  INVOICE_PAID = 'invoice.paid',
  INVOICE_PAYMENT_FAILED = 'invoice.payment_failed',
  CHECKOUT_SESSION_COMPLETED = 'checkout.session.completed',
}

export interface WebhookHandler {
  eventType: StripeWebhookEventType | string;
  handler: (event: StripeWebhookEvent) => Promise<void>;
}

export class StripeWebhookProcessor {
  private handlers: Map<string, WebhookHandler['handler'][]> = new Map();

  registerHandler(eventType: StripeWebhookEventType | string, handler: WebhookHandler['handler']): void {
    if (!this.handlers.has(eventType)) {
      this.handlers.set(eventType, []);
    }
    this.handlers.get(eventType)!.push(handler);
  }

  async processWebhook(event: StripeWebhookEvent): Promise<void> {
    const handlers = this.handlers.get(event.type) || [];
    
    if (handlers.length === 0) {
      console.log(`No handlers registered for event type: ${event.type}`);
      return;
    }

    await Promise.all(handlers.map(handler => handler(event)));
  }

  async handlePaymentSucceeded(event: StripeWebhookEvent): Promise<void> {
    const paymentIntent = event.data.object;
    console.log('Payment succeeded:', paymentIntent.id);
    
    // TODO: Update donation record in database
    // TODO: Send confirmation email
    // TODO: Update donor statistics
  }

  async handleSubscriptionCreated(event: StripeWebhookEvent): Promise<void> {
    const subscription = event.data.object;
    console.log('Subscription created:', subscription.id);
    
    // TODO: Create recurring donation record
    // TODO: Send welcome email
    // TODO: Update donor profile
  }

  async handleSubscriptionCanceled(event: StripeWebhookEvent): Promise<void> {
    const subscription = event.data.object;
    console.log('Subscription canceled:', subscription.id);
    
    // TODO: Update recurring donation status
    // TODO: Send cancellation confirmation
    // TODO: Update donor statistics
  }

  async handleChargeRefunded(event: StripeWebhookEvent): Promise<void> {
    const charge = event.data.object;
    console.log('Charge refunded:', charge.id);
    
    // TODO: Update donation record
    // TODO: Send refund confirmation
    // TODO: Update financial reports
  }

  async handleInvoicePaymentFailed(event: StripeWebhookEvent): Promise<void> {
    const invoice = event.data.object;
    console.log('Invoice payment failed:', invoice.id);
    
    // TODO: Send payment failure notification
    // TODO: Update subscription status
    // TODO: Retry payment logic
  }
}

export const stripeWebhookProcessor = new StripeWebhookProcessor();

stripeWebhookProcessor.registerHandler(
  StripeWebhookEventType.PAYMENT_INTENT_SUCCEEDED,
  stripeWebhookProcessor.handlePaymentSucceeded.bind(stripeWebhookProcessor)
);

stripeWebhookProcessor.registerHandler(
  StripeWebhookEventType.SUBSCRIPTION_CREATED,
  stripeWebhookProcessor.handleSubscriptionCreated.bind(stripeWebhookProcessor)
);

stripeWebhookProcessor.registerHandler(
  StripeWebhookEventType.SUBSCRIPTION_DELETED,
  stripeWebhookProcessor.handleSubscriptionCanceled.bind(stripeWebhookProcessor)
);

stripeWebhookProcessor.registerHandler(
  StripeWebhookEventType.CHARGE_REFUNDED,
  stripeWebhookProcessor.handleChargeRefunded.bind(stripeWebhookProcessor)
);

stripeWebhookProcessor.registerHandler(
  StripeWebhookEventType.INVOICE_PAYMENT_FAILED,
  stripeWebhookProcessor.handleInvoicePaymentFailed.bind(stripeWebhookProcessor)
);