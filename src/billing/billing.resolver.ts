import { Resolver, Query, Mutation, Args, Context } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { GqlAuthGuard } from '../common/guards/gql-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { BillingService } from './billing.service';
import { Plan, CheckoutSession, QuotaStatus } from './dto/billing.types';
import { PlanTier, Subscription } from './schemas/subscription.schema';

@Resolver()
export class BillingResolver {
  constructor(private readonly billingService: BillingService) {}

  @Query(() => [Plan])
  plans(): Plan[] {
    return this.billingService.listPlans().map((p) => ({
      tier: p.tier,
      name: p.name,
      priceMonthly: p.priceMonthly,
      monthlyVideoQuota: p.monthlyVideoQuota,
      seats: p.seats,
      features: p.features,
      autoPosting: p.autoPosting,
      apiAccess: p.apiAccess,
    }));
  }

  @UseGuards(GqlAuthGuard)
  @Query(() => Subscription)
  async mySubscription(@CurrentUser() account: any): Promise<Subscription> {
    return this.billingService.getSubscription(account._id);
  }

  @UseGuards(GqlAuthGuard)
  @Query(() => QuotaStatus)
  async myQuota(@CurrentUser() account: any): Promise<QuotaStatus> {
    return this.billingService.checkQuota(account._id);
  }

  @UseGuards(GqlAuthGuard)
  @Mutation(() => CheckoutSession)
  async createCheckoutSession(
    @CurrentUser() account: any,
    @Args('tier', { type: () => PlanTier }) tier: PlanTier,
  ): Promise<CheckoutSession> {
    return this.billingService.createCheckoutSession(account._id, tier);
  }

  @UseGuards(GqlAuthGuard)
  @Mutation(() => String)
  async cancelSubscription(@CurrentUser() account: any): Promise<string> {
    await this.billingService.cancelSubscription(account._id);
    return 'Subscription cancellation scheduled at period end';
  }

  @UseGuards(GqlAuthGuard)
  @Mutation(() => String)
  async billingPortalUrl(@CurrentUser() account: any): Promise<string> {
    return this.billingService.getPortalUrl(account._id);
  }

  @Mutation(() => Boolean)
  async stripeWebhook(@Context() ctx: any): Promise<boolean> {
    const req = ctx.req;
    const raw = req.rawBody ?? Buffer.from(JSON.stringify(req.body ?? {}));
    const signature = req.headers['stripe-signature'];
    const result = await this.billingService.handleWebhook(raw, signature);
    return result.received;
  }
}
