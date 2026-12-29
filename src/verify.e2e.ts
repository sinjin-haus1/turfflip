/**
 * Standalone verification harness: boots the TurfFlip GraphQL API against an
 * in-memory MongoDB, then exercises register -> create job -> generate video.
 *
 * Run with: npx ts-node -r tsconfig-paths/register src/verify.e2e.ts
 */
import { MongoMemoryServer } from 'mongodb-memory-server';
import { NestFactory } from '@nestjs/core';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { GraphQLModule } from '@nestjs/graphql';
import { join } from 'path';

// AppModule reads MONGODB_URI at import time, so it must be required lazily
// AFTER the in-memory server has published its URI.
// eslint-disable-next-line @typescript-eslint/no-var-requires
const loadAppModule = (): typeof import('./app.module').AppModule =>
  require('./app.module').AppModule;

async function gql(
  url: string,
  query: string,
  variables?: Record<string, unknown>,
  headers: Record<string, string> = {},
) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify({ query, variables }),
  });
  return res.json();
}

async function main() {
  const mongod = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongod.getUri('turfflip');

  const AppModule = loadAppModule();

  const app = await NestFactory.create(AppModule, { logger: ['error', 'warn'] });
  await app.listen(4199);
  const url = 'http://localhost:4199/graphql';

  const schema = await gql(url, '{ __schema { queryType { fields { name } } } }');
  const queries = schema.data?.__schema?.queryType?.fields.map((f: any) => f.name) ?? [];
  console.log('QUERIES:', queries.join(', '));

  const email = `floortest${Date.now()}@example.com`;
  const reg = await gql(
    url,
    `mutation ($input: RegisterInput!) {
       register(input: $input) { token account { _id businessName turfSpecialty } }
     }`,
    { input: { email, password: 'pass1234', businessName: 'Test Turf Co', turfSpecialty: 'residential' } },
  );
  if (reg.errors) {
    console.log('REGISTER_ERRORS:', JSON.stringify(reg.errors));
    process.exit(1);
  }
  const token = reg.data.register.token;
  console.log('REGISTERED:', reg.data.register.account.businessName, '|', reg.data.register.account.turfSpecialty);

  const auth = { authorization: `Bearer ${token}` };

  const job = await gql(
    url,
    `mutation ($input: CreateTurfJobInput!) {
       createTurfJob(input: $input) { _id jobType turfMaterial yardStyle location }
     }`,
    {
      input: {
        jobType: 'INSTALL',
        turfMaterial: 'POLYETHYLENE',
        yardStyle: 'FULL_BACKYARD',
        location: '123 Main St, Brooklyn, NY',
        description: '1,200 sq ft backyard, 6 tons of compacted base, olive poly turf',
        beforeImageUrl: 'https://example.com/before.jpg',
        afterImageUrl: 'https://example.com/after.jpg',
      },
    },
    auth,
  );
  if (job.errors) {
    console.log('JOB_ERRORS:', JSON.stringify(job.errors));
    process.exit(1);
  }
  console.log('JOB_CREATED:', JSON.stringify(job.data.createTurfJob));

  const video = await gql(
    url,
    `mutation ($input: GenerateVideoInput!) {
       generateVideo(input: $input) { _id status style aspectRatio turfJobId }
     }`,
    {
      input: {
        turfJobId: job.data.createTurfJob._id,
        beforeImageUrl: 'https://example.com/before.jpg',
        afterImageUrl: 'https://example.com/after.jpg',
        style: 'TURF_REVEAL',
        aspectRatio: 'R9_16',
      },
    },
    auth,
  );
  if (video.errors) {
    console.log('VIDEO_ERRORS:', JSON.stringify(video.errors));
    process.exit(1);
  }
  console.log('VIDEO_GENERATED:', JSON.stringify(video.data.generateVideo));

  const list = await gql(
    url,
    '{ myTurfJobs { _id jobType turfMaterial location } myVideos { _id status style } }',
    undefined,
    auth,
  );
  if (list.errors) {
    console.log('LIST_ERRORS:', JSON.stringify(list.errors));
    process.exit(1);
  }
  console.log('JOBS:', list.data.myTurfJobs.length, '| VIDEOS:', list.data.myVideos.length);
  console.log('VIDEO_STATUS:', list.data.myVideos[0]?.status);

  await app.close();
  await mongod.stop();
  console.log('\nALL_CHECKS_PASSED');
  process.exit(0);
}

main().catch((e) => {
  console.error('VERIFY_FAILED:', e);
  process.exit(1);
});
