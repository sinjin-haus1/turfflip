import { InputType, Field } from '@nestjs/graphql';
import { JobType, TurfMaterial, YardStyle } from '../schemas/turf-job.schema';

@InputType()
export class CreateTurfJobInput {
  @Field({ nullable: true })
  beforeImageUrl?: string;

  @Field({ nullable: true })
  afterImageUrl?: string;

  @Field(() => JobType)
  jobType: JobType;

  @Field(() => TurfMaterial)
  turfMaterial: TurfMaterial;

  @Field(() => YardStyle)
  yardStyle: YardStyle;

  @Field({ nullable: true })
  description?: string;

  @Field({ nullable: true })
  location?: string;
}
