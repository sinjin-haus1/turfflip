import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Field, ID, ObjectType, registerEnumType } from '@nestjs/graphql';

export enum VideoStatus {
  PENDING = 'PENDING',
  GENERATING = 'GENERATING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

export enum VideoStyle {
  TURF_REVEAL = 'TURF_REVEAL',
  DRONE_TRANSFORM = 'DRONE_TRANSFORM',
  SEAM_DETAIL = 'SEAM_DETAIL',
  PET_FRIENDLY = 'PET_FRIENDLY',
  BEFORE_AFTER = 'BEFORE_AFTER',
  FULL_YARD_REVEAL = 'FULL_YARD_REVEAL',
}

export enum AspectRatio {
  R9_16 = 'R9_16',
  R1_1 = 'R1_1',
  R16_9 = 'R16_9',
}

registerEnumType(VideoStatus, { name: 'VideoStatus' });
registerEnumType(VideoStyle, { name: 'VideoStyle' });
registerEnumType(AspectRatio, { name: 'AspectRatio' });

export type VideoDocument = Video & Document;

@ObjectType()
@Schema({ timestamps: true })
export class Video {
  @Field(() => ID)
  _id: string;

  @Field()
  @Prop({ type: Types.ObjectId, ref: 'Account', required: true })
  accountId: string;

  @Field({ nullable: true })
  @Prop({ type: Types.ObjectId, ref: 'TurfJob' })
  turfJobId: string;

  @Field(() => VideoStatus)
  @Prop({ required: true, enum: VideoStatus, default: VideoStatus.PENDING })
  status: VideoStatus;

  @Field({ nullable: true })
  @Prop()
  outputUrl: string;

  @Field(() => VideoStyle)
  @Prop({ required: true, enum: VideoStyle })
  style: VideoStyle;

  @Field(() => AspectRatio)
  @Prop({ required: true, enum: AspectRatio })
  aspectRatio: AspectRatio;

  @Field({ nullable: true })
  @Prop()
  narrationUrl: string;

  @Field({ nullable: true })
  @Prop()
  errorMessage: string;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}

export const VideoSchema = SchemaFactory.createForClass(Video);
