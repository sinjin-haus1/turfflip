import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TurfJobsService } from './turf-jobs.service';
import { TurfJobsResolver } from './turf-jobs.resolver';
import { TurfJob, TurfJobSchema } from './schemas/turf-job.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: TurfJob.name, schema: TurfJobSchema }]),
  ],
  providers: [TurfJobsService, TurfJobsResolver],
  exports: [TurfJobsService],
})
export class TurfJobsModule {}