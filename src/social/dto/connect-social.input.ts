import { InputType, Field } from '@nestjs/graphql';
import { Platform } from '../schemas/social-account.schema';

@InputType()
export class ConnectSocialInput {
  @Field(() => Platform)
  platform: Platform;

  @Field()
  accessToken: string;

  @Field({ nullable: true })
  refreshToken?: string;

  @Field({ nullable: true })
  username?: string;
}