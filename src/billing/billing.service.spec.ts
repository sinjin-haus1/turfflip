import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { BillingService } from './billing.service';
import { Subscription, PlanTier } from './schemas/subscription.schema';
import { PLANS } from './billing.constants';

describe('BillingService', () => {
  let service: BillingService;
  let model: any;

  const makeDoc = (overrides: any = {}) => ({
    ...overrides,
    save: jest.fn().mockImplementation(async function (this: any) {
      return this;
    }),
  });

  beforeEach(async () => {
    const store: any = { docs: [] };
    model = {
      findOne: jest.fn(() => ({
        exec: jest.fn(async () => store.docs[0] ?? null),
      })),
      findOneAndUpdate: jest.fn(() => ({ exec: jest.fn(async () => null) })),
      updateMany: jest.fn(() => ({ exec: jest.fn(async () => null) })),
      updateOne: jest.fn(() => ({ exec: jest.fn(async () => null) })),
      create: jest.fn(async (doc: any) => {
        const d = makeDoc(doc);
        store.docs.push(d);
        return d;
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BillingService,
        { provide: getModelToken(Subscription.name), useValue: model },
      ],
    }).compile();

    service = module.get<BillingService>(BillingService);
  });

  it('exposes the three pricing tiers from the revenue model', () => {
    const plans = service.listPlans();
    expect(plans.map((p) => p.tier)).toEqual([
      PlanTier.STARTER,
      PlanTier.PRO,
      PlanTier.TEAM,
    ]);
    expect(plans[0].priceMonthly).toBe(49);
    expect(plans[1].priceMonthly).toBe(99);
    expect(plans[2].priceMonthly).toBe(249);
    expect(plans[1].autoPosting).toBe(true);
    expect(plans[2].apiAccess).toBe(true);
  });

  it('creates a Starter subscription when the account has none', async () => {
    const sub = await service.getSubscription('acct-1');
    expect(sub.tier).toBe(PlanTier.STARTER);
    expect(sub.active).toBe(false);
    expect(model.create).toHaveBeenCalled();
  });

  it('enforces the monthly video quota for the current tier', async () => {
    model.findOne = jest.fn(() => ({
      exec: jest.fn(async () =>
        makeDoc({ accountId: 'acct-1', tier: PlanTier.STARTER, videosUsedThisPeriod: 15 }),
      ),
    }));

    const quota = await service.checkQuota('acct-1');
    expect(quota.allowed).toBe(false);
    expect(quota.used).toBe(15);
    expect(quota.limit).toBe(15);
  });

  it('allows generation while under the quota', async () => {
    model.findOne = jest.fn(() => ({
      exec: jest.fn(async () =>
        makeDoc({ accountId: 'acct-1', tier: PlanTier.PRO, videosUsedThisPeriod: 3 }),
      ),
    }));

    const quota = await service.checkQuota('acct-1');
    expect(quota.allowed).toBe(true);
    expect(quota.limit).toBe(40);
  });

  it('increments usage when a video is generated', async () => {
    await service.recordVideoUsage('acct-1');
    expect(model.updateOne).toHaveBeenCalledWith(
      { accountId: 'acct-1' },
      { $inc: { videosUsedThisPeriod: 1 } },
    );
  });

  it('returns a local checkout URL when Stripe is not configured', async () => {
    const session = await service.createCheckoutSession('acct-1', PlanTier.PRO);
    expect(session.sessionId).toMatch(/^local_pro_/);
    expect(session.url).toContain('tier=PRO');
  });

  it('resets the video counter on invoice.paid', async () => {
    await service.handleWebhook(
      Buffer.from(
        JSON.stringify({
          type: 'invoice.paid',
          data: { object: { subscription: 'sub_123' } },
        }),
      ),
      undefined,
    );
    expect(model.updateOne).toHaveBeenCalledWith(
      { stripeSubscriptionId: 'sub_123' },
      { videosUsedThisPeriod: 0, active: true, status: 'active' },
    );
  });

  it('marks the subscription canceled on customer.subscription.deleted', async () => {
    await service.handleWebhook(
      Buffer.from(
        JSON.stringify({
          type: 'customer.subscription.deleted',
          data: { object: { id: 'sub_123', status: 'canceled' } },
        }),
      ),
      undefined,
    );
    expect(model.updateMany).toHaveBeenCalledWith(
      { stripeSubscriptionId: 'sub_123' },
      { status: 'canceled', active: false },
    );
  });

  it('keeps every plan within the advertised monthly video quota', () => {
    for (const plan of PLANS) {
      expect(plan.monthlyVideoQuota).toBeGreaterThan(0);
    }
  });
});
