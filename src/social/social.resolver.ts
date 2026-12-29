import { Resolver, Query, Mutation, Args, ID, ObjectType, Field } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { SocialService } from './social.service';
import { SocialAccount, Platform } from './schemas/social-account.schema';
import { ConnectSocialInput } from './dto/connect-social.input';
import { GqlAuthGuard } from '../common/guards/gql-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ObjectType()
export class PostVideoResponse {
  @Field()
  success: boolean;

  @Field()
  postUrl: string;
}

@Resolver(() => SocialAccount)
export class SocialResolver {
  constructor(private socialService: SocialService) {}

  @Mutation(() => SocialAccount)
  @UseGuards(GqlAuthGuard)
  async connectSocial(
    @Args('input') input: ConnectSocialInput,
    @CurrentUser() user,
  ): Promise<SocialAccount> {
    return this.socialService.connectSocial(input, user._id);
  }

  @Query(() => [SocialAccount])
  @UseGuards(GqlAuthGuard)
  async mySocialAccounts(@CurrentUser() user): Promise<SocialAccount[]> {
    return this.socialService.findAllByAccount(user._id);
  }

  @Mutation(() => PostVideoResponse)
  @UseGuards(GqlAuthGuard)
  async postVideo(
    @Args('videoId', { type: () => ID }) videoId: string,
    @Args('platform', { type: () => Platform }) platform: Platform,
    @CurrentUser() user,
  ): Promise<PostVideoResponse> {
    return this.socialService.postVideo(videoId, platform, user._id);
  }
}