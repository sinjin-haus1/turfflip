import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import Stripe from 'stripe';
import { Subscription, SubscriptionDocument, PlanTier } from './schemas/subscription.schema';
import { PLANS, PlanDefinition, planFor } from './billing.constants';

@Injectable()
export class BillingService {
  private readonly logger = new Logger(BillingService.name);
  private stripe?: Stripe;

  constructor(
    @InjectModel(Subscription.name)
    private subscriptionModel: Model<SubscriptionDocument>,
  ) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (key) {
      this.stripe = new Stripe(key, { apiVersion: '2026-12-16.endive' });
    } else {
      this.logger.warn('[BillingService] STRIPE_SECRET_KEY not set - running in local/dev mode');
    }
  }

  listPlans(): PlanDefinition[] {
    return PLANS;
  }

  async getSubscription(accountId: string): Promise<Subscription> {
    let sub = await this.subscriptionModel.findOne({ accountId }).exec();
    if (!sub) {
      sub = await this.subscriptionModel.create({
        accountId,
        tier: PlanTier.STARTER,
        active: false,
        status: 'inactive',
        videosUsedThisPeriod: 0,
      });
    }
    return sub;
  }

  /**
   * Creates a Stripe Checkout session for the requested tier and returns the redirect URL.
   * Falls back to a local marker URL when Stripe is not configured, so the flow stays testable.
   */
  async createCheckoutSession(accountId: string, tier: PlanTier): Promise<{ url: string; sessionId: string }> {
    const plan = planFor(tier);
    const sub = await this.getSubscription(accountId);

    if (!this.stripe) {
      const sessionId = `local_${tier.toLowerCase()}_${Date.now()}`;
      this.logger.log(`[BillingService] Local checkout session for ${accountId} tier ${tier}`);
      return {
        sessionId,
        url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/billing/checkout?session_id=${sessionId}&tier=${tier}`,
      };
    }

    const priceId = process.env[plan.priceIdEnv];
    if (!priceId) {
      throw new BadRequestException(
        `Stripe price not configured for ${plan.name}. Set ${plan.priceIdEnv}.`,
      );
    }

    const session = await this.stripe.checkout.sessions.create({
      mode: 'subscription',
      customer: sub.stripeCustomerId || undefined,
      line_items: [{ price: priceId, quantity: 1 }],
      metadata: { accountId, tier: plan.tier },
      success_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/billing?session_id={CHECKOUT_SESSION_ID}&success=1`,
      cancel_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/billing?canceled=1`,
    });

    return { sessionId: session.id, url: session.url || '' };
  }

  /**
   * Handles Stripe webhook events. Subscription lifecycle events update local state;
   * invoice events reset the monthly video counter.
   */
  async handleWebhook(rawBody: Buffer, signature: string | undefined): Promise<{ received: boolean }> {
    if (!this.stripe) {
      this.logger.warn('[BillingService] Stripe not configured - processing webhook in local/dev mode');
    }

    const secret = process.env.STRIPE_WEBHOOK_SECRET;
    let event: Stripe.Event;

    if (this.stripe && secret && signature) {
      try {
        event = this.stripe.webhooks.constructEvent(rawBody, signature, secret);
      } catch (err) {
        this.logger.error(`[BillingService] Webhook signature verification failed: ${err}`);
        throw new BadRequestException('Invalid webhook signature');
      }
    } else {
      const body = JSON.parse(rawBody.toString('utf8'));
      event = body as Stripe.Event;
    }

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const accountId = session.metadata?.accountId;
        const tier = (session.metadata?.tier as PlanTier) || PlanTier.STARTER;
        if (accountId) {
          await this.subscriptionModel
            .findOneAndUpdate(
              { accountId },
              {
                tier,
                active: true,
                status: 'active',
                stripeCustomerId: session.customer as string,
                stripeSubscriptionId: session.subscription as string,
                videosUsedThisPeriod: 0,
              },
              { upsert: true, new: true },
            )
            .exec();
        }
        break;
      }
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        const status = event.type === 'customer.subscription.deleted' ? 'canceled' : subscription.status;
        await this.subscriptionModel
          .updateMany(
            { stripeSubscriptionId: subscription.id },
            { status, active: status === 'active' || status === 'trialing' },
          )
          .exec();
        break;
      }
      case 'invoice.paid': {
        const invoice = event.data.object as Stripe.Invoice;
        const rawSub = (invoice as any).subscription;
        const subscriptionId = typeof rawSub === 'string' ? rawSub : rawSub?.id;
        if (subscriptionId) {
          await this.subscriptionModel
            .updateOne(
              { stripeSubscriptionId: subscriptionId },
              { videosUsedThisPeriod: 0, active: true, status: 'active' },
            )
            .exec();
        }
        break;
      }
      default:
        this.logger.log(`[BillingService] Unhandled Stripe event: ${event.type}`);
    }

    return { received: true };
  }

  async cancelSubscription(accountId: string): Promise<Subscription> {
    const sub = await this.getSubscription(accountId);
    if (this.stripe && sub.stripeSubscriptionId) {
      await this.stripe.subscriptions.update(sub.stripeSubscriptionId, {
        cancel_at_period_end: true,
      });
    }
    const updated = await this.subscriptionModel
      .findOneAndUpdate(
        { accountId },
        { status: 'cancel_at_period_end' },
        { new: true },
      )
      .exec();
    return (updated as Subscription) || sub;
  }

  /** Quota check used by the video generation pipeline. */
  async checkQuota(accountId: string): Promise<{ allowed: boolean; used: number; limit: number; tier: PlanTier }> {
    const sub = await this.getSubscription(accountId);
    const plan = planFor(sub.tier);
    const used = sub.videosUsedThisPeriod || 0;
    return { allowed: used < plan.monthlyVideoQuota, used, limit: plan.monthlyVideoQuota, tier: sub.tier };
  }

  async recordVideoUsage(accountId: string): Promise<void> {
    await this.subscriptionModel.updateOne({ accountId }, { $inc: { videosUsedThisPeriod: 1 } }).exec();
  }

  async getPortalUrl(accountId: string): Promise<string> {
    const sub = await this.getSubscription(accountId);
    if (!this.stripe || !sub.stripeCustomerId) {
      return `${process.env.FRONTEND_URL || 'http://localhost:3000'}/billing`;
    }
    const session = await this.stripe.billingPortal.sessions.create({
      customer: sub.stripeCustomerId,
      return_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/billing`,
    });
    return session.url;
  }
}
