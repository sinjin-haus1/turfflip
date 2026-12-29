import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Video, VideoDocument, VideoStatus } from './schemas/video.schema';
import { GenerateVideoInput } from './dto/generate-video.input';
import { VideoGeneratorService } from './video-generator.service';
import { TtsService } from './tts.service';
import { BillingService } from '../billing/billing.service';

@Injectable()
export class VideosService {
  constructor(
    @InjectModel(Video.name) private videoModel: Model<VideoDocument>,
    private videoGenerator: VideoGeneratorService,
    private ttsService: TtsService,
    private billingService: BillingService,
  ) {}

  async generateVideo(input: GenerateVideoInput, accountId: string): Promise<Video> {
    const quota = await this.billingService.checkQuota(accountId);
    if (!quota.allowed) {
      throw new BadRequestException(
        `Monthly video limit reached (${quota.used}/${quota.limit}). Upgrade your plan to keep generating.`,
      );
    }

    const video = new this.videoModel({
      ...input,
      accountId: accountId,
      status: VideoStatus.PENDING,
    });
    await video.save();

    await this.billingService.recordVideoUsage(accountId);

    this.processVideoGeneration(video._id.toString(), input).catch(console.error);

    return video;
  }

  private async processVideoGeneration(videoId: string, input: GenerateVideoInput): Promise<void> {
    try {
      await this.videoModel.findByIdAndUpdate(videoId, { status: VideoStatus.GENERATING });

      const narrationUrl = await this.ttsService.generateTurfNarration(
        input.narrationScript || '',
        input.style,
      );

      const outputUrl = await this.videoGenerator.generateVideo(
        input.beforeImageUrl,
        input.afterImageUrl,
        input.style,
        input.aspectRatio,
        narrationUrl,
      );

      await this.videoModel.findByIdAndUpdate(videoId, {
        status: VideoStatus.COMPLETED,
        outputUrl,
        narrationUrl,
      });
    } catch (error: any) {
      await this.videoModel.findByIdAndUpdate(videoId, {
        status: VideoStatus.FAILED,
        errorMessage: error.message,
      });
    }
  }

  async findAllByAccount(accountId: string): Promise<Video[]> {
    return this.videoModel
      .find({ accountId: accountId })
      .sort({ createdAt: -1 })
      .exec();
  }

  async findById(id: string): Promise<Video> {
    const video: any = await this.videoModel.findById(id).exec();
    if (!video) {
      throw new NotFoundException('Video not found');
    }
    return video;
  }
}