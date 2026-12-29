import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { TurfJobsService } from './turf-jobs.service';
import { TurfJob } from './schemas/turf-job.schema';
import { CreateTurfJobInput } from './dto/create-turf-job.input';
import { GqlAuthGuard } from '../common/guards/gql-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Resolver(() => TurfJob)
export class TurfJobsResolver {
  constructor(private turfJobsService: TurfJobsService) {}

  @Mutation(() => TurfJob)
  @UseGuards(GqlAuthGuard)
  async createTurfJob(
    @Args('input') input: CreateTurfJobInput,
    @CurrentUser() user,
  ): Promise<TurfJob> {
    return this.turfJobsService.create(input, user._id);
  }

  @Query(() => [TurfJob])
  @UseGuards(GqlAuthGuard)
  async myTurfJobs(@CurrentUser() user): Promise<TurfJob[]> {
    return this.turfJobsService.findAllByAccount(user._id);
  }

  @Query(() => TurfJob, { nullable: true })
  @UseGuards(GqlAuthGuard)
  async turfJob(@Args('id', { type: () => ID }) id: string): Promise<TurfJob> {
    return this.turfJobsService.findById(id);
  }
}