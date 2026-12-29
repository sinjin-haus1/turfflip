import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { VideosService } from './videos.service';
import { Video } from './schemas/video.schema';
import { GenerateVideoInput } from './dto/generate-video.input';
import { GqlAuthGuard } from '../common/guards/gql-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Resolver(() => Video)
export class VideosResolver {
  constructor(private videosService: VideosService) {}

  @Mutation(() => Video)
  @UseGuards(GqlAuthGuard)
  async generateVideo(
    @Args('input') input: GenerateVideoInput,
    @CurrentUser() user,
  ): Promise<Video> {
    return this.videosService.generateVideo(input, user._id);
  }

  @Query(() => [Video])
  @UseGuards(GqlAuthGuard)
  async myVideos(@CurrentUser() user): Promise<Video[]> {
    return this.videosService.findAllByAccount(user._id);
  }

  @Query(() => Video, { nullable: true })
  @UseGuards(GqlAuthGuard)
  async video(@Args('id', { type: () => ID }) id: string): Promise<Video> {
    return this.videosService.findById(id);
  }
}