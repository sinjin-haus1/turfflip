import { PlanTier } from './schemas/subscription.schema';

export interface PlanDefinition {
  tier: PlanTier;
  name: string;
  priceMonthly: number;
  priceIdEnv: string;
  monthlyVideoQuota: number;
  seats: number;
  features: string[];
  autoPosting: boolean;
  apiAccess: boolean;
}

/**
 * Pricing model for TurfFlip (AI before/after video for artificial turf installers).
 * Starter $49/mo - 15 videos/mo, Pro $99/mo - 40 videos/mo + auto-posting, Team $249/mo - 3 seats + API.
 */
export const PLANS: PlanDefinition[] = [
  {
    tier: PlanTier.STARTER,
    name: 'Starter',
    priceMonthly: 49,
    priceIdEnv: 'STRIPE_PRICE_STARTER',
    monthlyVideoQuota: 15,
    seats: 1,
    features: [
      '15 AI before/after videos per month',
      'Turf-specific voiceover narration',
      'Trending #artificialturf caption library',
      'TikTok / Reels / Shorts export',
    ],
    autoPosting: false,
    apiAccess: false,
  },
  {
    tier: PlanTier.PRO,
    name: 'Pro',
    priceMonthly: 99,
    priceIdEnv: 'STRIPE_PRICE_PRO',
    monthlyVideoQuota: 40,
    seats: 1,
    features: [
      '40 AI before/after videos per month',
      'Everything in Starter',
      'Auto-posting to TikTok, Instagram Reels and YouTube Shorts',
      'Priority FFmpeg render queue',
    ],
    autoPosting: true,
    apiAccess: false,
  },
  {
    tier: PlanTier.TEAM,
    name: 'Team',
    priceMonthly: 249,
    priceIdEnv: 'STRIPE_PRICE_TEAM',
    monthlyVideoQuota: 120,
    seats: 3,
    features: [
      '120 AI before/after videos per month',
      'Everything in Pro',
      '3 team seats',
      'Public API access for bulk job intake',
    ],
    autoPosting: true,
    apiAccess: true,
  },
];

export function planFor(tier: PlanTier): PlanDefinition {
  const plan = PLANS.find((p) => p.tier === tier);
  if (!plan) {
    throw new Error(`Unknown plan tier: ${tier}`);
  }
  return plan;
}
