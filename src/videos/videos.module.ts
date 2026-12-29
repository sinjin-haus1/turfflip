import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { VideosService } from './videos.service';
import { VideosResolver } from './videos.resolver';
import { VideoGeneratorService } from './video-generator.service';
import { TtsService } from './tts.service';
import { Video, VideoSchema } from './schemas/video.schema';
import { BillingModule } from '../billing/billing.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Video.name, schema: VideoSchema }]),
    BillingModule,
  ],
  providers: [VideosService, VideosResolver, VideoGeneratorService, TtsService],
  exports: [VideosService],
})
export class VideosModule {}