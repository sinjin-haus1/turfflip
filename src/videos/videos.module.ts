import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { VideosService } from './videos.service';
import { VideosResolver } from './videos.resolver';
import { VideoGeneratorService } from './video-generator.service';
import { TtsService } from './tts.service';
import { Video, VideoSchema } from './schemas/video.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Video.name, schema: VideoSchema }]),
  ],
  providers: [VideosService, VideosResolver, VideoGeneratorService, TtsService],
  exports: [VideosService],
})
export class VideosModule {}