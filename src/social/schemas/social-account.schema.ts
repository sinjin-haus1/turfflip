import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Field, ID, ObjectType, registerEnumType } from '@nestjs/graphql';

export enum Platform {
  TIKTOK = 'TIKTOK',
  INSTAGRAM = 'INSTAGRAM',
  YOUTUBE = 'YOUTUBE',
}

export enum AccountStatus {
  CONNECTED = 'CONNECTED',
  REVOKED = 'REVOKED',
}

registerEnumType(Platform, { name: 'Platform' });
registerEnumType(AccountStatus, { name: 'AccountStatus' });

export type SocialAccountDocument = SocialAccount & Document;

@ObjectType()
@Schema({ timestamps: true })
export class SocialAccount {
  @Field(() => ID)
  _id: string;

  @Field()
  @Prop({ type: Types.ObjectId, ref: 'Account', required: true })
  accountId: string;

  @Field(() => Platform)
  @Prop({ required: true, enum: Platform })
  platform: Platform;

  @Field({ nullable: true })
  @Prop()
  accessToken: string;

  @Field({ nullable: true })
  @Prop()
  refreshToken: string;

  @Field(() => AccountStatus)
  @Prop({ required: true, enum: AccountStatus, default: AccountStatus.CONNECTED })
  status: AccountStatus;

  @Field({ nullable: true })
  @Prop()
  username: string;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}

export const SocialAccountSchema = SchemaFactory.createForClass(SocialAccount);