import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { MongooseModule } from '@nestjs/mongoose';
import { join } from 'path';
import { AccountsModule } from './accounts/accounts.module';
import { TurfJobsModule } from './turf-jobs/turf-jobs.module';
import { VideosModule } from './videos/videos.module';
import { SocialModule } from './social/social.module';
import { CloudinaryModule } from './cloudinary/cloudinary.module';
import { BillingModule } from './billing/billing.module';

@Module({
  imports: [
    MongooseModule.forRoot(process.env.MONGODB_URI || 'mongodb://localhost:27017/turfflip'),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      sortSchema: true,
      playground: true,
      introspection: true,
      context: ({ req }) => ({ req }),
    }),
    AccountsModule,
    TurfJobsModule,
    VideosModule,
    SocialModule,
    CloudinaryModule,
    BillingModule,
  ],
})
export class AppModule {}