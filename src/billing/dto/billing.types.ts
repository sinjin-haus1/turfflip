import { ObjectType, Field } from '@nestjs/graphql';
import { PlanTier } from '../schemas/subscription.schema';

@ObjectType()
export class Plan {
  @Field(() => PlanTier)
  tier: PlanTier;

  @Field()
  name: string;

  @Field()
  priceMonthly: number;

  @Field()
  monthlyVideoQuota: number;

  @Field()
  seats: number;

  @Field(() => [String])
  features: string[];

  @Field()
  autoPosting: boolean;

  @Field()
  apiAccess: boolean;
}

@ObjectType()
export class CheckoutSession {
  @Field()
  url: string;

  @Field()
  sessionId: string;
}

@ObjectType()
export class QuotaStatus {
  @Field()
  allowed: boolean;

  @Field()
  used: number;

  @Field()
  limit: number;

  @Field(() => PlanTier)
  tier: PlanTier;
}
