import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SocialService } from './social.service';
import { SocialResolver } from './social.resolver';
import { SocialAccount, SocialAccountSchema } from './schemas/social-account.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: SocialAccount.name, schema: SocialAccountSchema }]),
  ],
  providers: [SocialService, SocialResolver],
  exports: [SocialService],
})
export class SocialModule {}