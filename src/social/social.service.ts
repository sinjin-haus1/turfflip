import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SocialAccount, SocialAccountDocument } from './schemas/social-account.schema';
import { ConnectSocialInput } from './dto/connect-social.input';

@Injectable()
export class SocialService {
  private readonly logger = new Logger(SocialService.name);

  constructor(
    @InjectModel(SocialAccount.name) private socialAccountModel: Model<SocialAccountDocument>,
  ) {}

  async connectSocial(input: ConnectSocialInput, accountId: string): Promise<SocialAccount> {
    const existing: any = await this.socialAccountModel.findOne({
      accountId: accountId,
      platform: input.platform,
    });

    if (existing) {
      existing.accessToken = input.accessToken;
      if (input.refreshToken) {
        existing.refreshToken = input.refreshToken;
      }
      return existing.save();
    }

    const socialAccount = new this.socialAccountModel({
      ...input,
      accountId: accountId,
    });
    return socialAccount.save();
  }

  async findAllByAccount(accountId: string): Promise<SocialAccount[]> {
    return this.socialAccountModel
      .find({ accountId: accountId })
      .exec();
  }

  async postVideo(videoId: string, platform: any, accountId: string): Promise<{ success: boolean; postUrl: string }> {
    const socialAccount: any = await this.socialAccountModel.findOne({
      accountId: accountId,
      platform: platform,
    });

    if (!socialAccount) {
      throw new Error(`${platform} account not connected`);
    }

    this.logger.log(`[SocialService] Posting video ${videoId} to ${platform}`);

    switch (platform) {
      case 'TIKTOK':
        this.logger.log('[TikTok Stub] Would post to TikTok with access token');
        break;
      case 'INSTAGRAM':
        this.logger.log('[Instagram Stub] Would post to Instagram with access token');
        break;
      case 'YOUTUBE':
        this.logger.log('[YouTube Stub] Would post to YouTube with access token');
        break;
    }

    return {
      success: true,
      postUrl: `https://${platform.toLowerCase()}.com/post/stub-${Date.now()}`,
    };
  }
}