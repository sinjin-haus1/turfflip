import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Field, ID, ObjectType, registerEnumType } from '@nestjs/graphql';

export enum JobType {
  INSTALL = 'INSTALL',
  REPLACE = 'REPLACE',
  REPAIR = 'REPAIR',
  REFRESH = 'REFRESH',
  PET_FRIENDLY = 'PET_FRIENDLY',
  CUSTOM_COLOR = 'CUSTOM_COLOR',
}

export enum TurfMaterial {
  POLYETHYLENE = 'POLYETHYLENE',
  POLYPROPYLENE = 'POLYPROPYLENE',
  NYLON = 'NYLON',
  RUBBER = 'RUBBER',
  RECYCLED = 'RECYCLED',
  BLENDED = 'BLENDED',
}

export enum YardStyle {
  SMALL_PATIO = 'SMALL_PATIO',
  COURTYARD = 'COURTYARD',
  FULL_BACKYARD = 'FULL_BACKYARD',
  DOG_PARK = 'DOG_PARK',
  ROOFTOP = 'ROOFTOP',
  COMMERCIAL = 'COMMERCIAL',
}

registerEnumType(JobType, { name: 'JobType' });
registerEnumType(TurfMaterial, { name: 'TurfMaterial' });
registerEnumType(YardStyle, { name: 'YardStyle' });

export type TurfJobDocument = TurfJob & Document;

@ObjectType()
@Schema({ timestamps: true })
export class TurfJob {
  @Field(() => ID)
  _id: string;

  @Field()
  @Prop({ type: Types.ObjectId, ref: 'Account', required: true })
  accountId: string;

  @Field({ nullable: true })
  @Prop()
  beforeImageUrl: string;

  @Field({ nullable: true })
  @Prop()
  afterImageUrl: string;

  @Field(() => JobType)
  @Prop({ required: true, enum: JobType })
  jobType: JobType;

  @Field(() => TurfMaterial)
  @Prop({ required: true, enum: TurfMaterial })
  turfMaterial: TurfMaterial;

  @Field(() => YardStyle)
  @Prop({ required: true, enum: YardStyle })
  yardStyle: YardStyle;

  @Field({ nullable: true })
  @Prop()
  description: string;

  @Field({ nullable: true })
  @Prop()
  location: string;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}

export const TurfJobSchema = SchemaFactory.createForClass(TurfJob);
