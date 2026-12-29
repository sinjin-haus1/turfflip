import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { BadRequestException } from '@nestjs/common';
import { VideosService } from './videos.service';
import { Video } from './schemas/video.schema';

describe('VideosService quota enforcement', () => {
  let service: VideosService;
  let videoModel: any;
  let billingService: any;

  const buildService = async (quota: any) => {
    class FakeVideoModel {
      _id = { toString: () => 'vid-1' };
      constructor(public data: any) {}
      async save() {
        return this;
      }
    }
    videoModel = {
      findByIdAndUpdate: jest.fn().mockResolvedValue({}),
      find: jest.fn(() => ({ sort: jest.fn(() => ({ exec: jest.fn(async () => []) })) })),
      findById: jest.fn(() => ({ exec: jest.fn(async () => null) })),
    };
    billingService = {
      checkQuota: jest.fn().mockResolvedValue(quota),
      recordVideoUsage: jest.fn().mockResolvedValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VideosService,
        { provide: getModelToken(Video.name), useValue: FakeVideoModel },
        { provide: require('./video-generator.service').VideoGeneratorService, useValue: {} },
        { provide: require('./tts.service').TtsService, useValue: {} },
        { provide: require('../billing/billing.service').BillingService, useValue: billingService },
      ],
    }).compile();

    return module.get<VideosService>(VideosService);
  };

  it('blocks generation when the monthly quota is exhausted', async () => {
    service = await buildService({ allowed: false, used: 15, limit: 15, tier: 'STARTER' });

    await expect(
      service.generateVideo({ turfJobId: 'job-1', style: 'TURF_REVEAL' } as any, 'acct-1'),
    ).rejects.toThrow(BadRequestException);
    expect(billingService.recordVideoUsage).not.toHaveBeenCalled();
  });

  it('generates and records usage when under quota', async () => {
    service = await buildService({ allowed: true, used: 2, limit: 15, tier: 'STARTER' });

    await service.generateVideo({ turfJobId: 'job-1', style: 'TURF_REVEAL' } as any, 'acct-1');

    expect(billingService.recordVideoUsage).toHaveBeenCalledWith('acct-1');
  });
});
