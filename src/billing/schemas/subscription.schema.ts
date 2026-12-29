import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Field, ID, ObjectType, registerEnumType } from '@nestjs/graphql';

export type SubscriptionDocument = Subscription & Document;

export enum PlanTier {
  STARTER = 'STARTER',
  PRO = 'PRO',
  TEAM = 'TEAM',
}

registerEnumType(PlanTier, { name: 'PlanTier' });

@ObjectType()
@Schema({ timestamps: true })
export class Subscription {
  @Field(() => ID)
  _id: string;

  @Field()
  @Prop({ required: true, index: true })
  accountId: string;

  @Field(() => PlanTier)
  @Prop({ required: true, enum: Object.values(PlanTier), default: PlanTier.STARTER })
  tier: PlanTier;

  @Field()
  @Prop({ default: false })
  active: boolean;

  @Field()
  @Prop()
  stripeCustomerId?: string;

  @Field()
  @Prop()
  stripeSubscriptionId?: string;

  @Field()
  @Prop({ default: 0 })
  videosUsedThisPeriod: number;

  @Field()
  @Prop()
  currentPeriodEnd?: Date;

  @Field()
  @Prop({ default: 'active' })
  status: string;

  createdAt: Date;
  updatedAt: Date;
}

export const SubscriptionSchema = SchemaFactory.createForClass(Subscription);
