import { VideoGeneratorService } from './video-generator.service';
import { VideoStyle, AspectRatio } from './schemas/video.schema';

describe('VideoGeneratorService', () => {
  let service: VideoGeneratorService;

  beforeEach(() => {
    service = new VideoGeneratorService();
  });

  it('produces a trending caption with turf hashtags', () => {
    const caption = service.getTrendingCaption(
      VideoStyle.DRONE_TRANSFORM,
      'INSTALL',
      'POLYETHYLENE',
    );
    expect(caption).toMatch(/#artificialturf|#turfinstallation|#backyardmakeover/);
  });

  it('produces a caption for every video style', () => {
    for (const style of Object.values(VideoStyle)) {
      const caption = service.getTrendingCaption(style, 'INSTALL', 'POLYETHYLENE');
      expect(caption.length).toBeGreaterThan(10);
      expect(caption).toContain('#');
    }
  });

  it('never emits cabinet refinishing hashtags', () => {
    for (const style of Object.values(VideoStyle)) {
      const caption = service.getTrendingCaption(style, 'INSTALL', 'POLYETHYLENE');
      expect(caption).not.toMatch(/#turfrefinishing|#turfpainting|#kitchenturf/i);
    }
  });

  it('accepts every aspect ratio used by short-form platforms', () => {
    expect(Object.values(AspectRatio)).toEqual(
      expect.arrayContaining(['R9_16', 'R1_1', 'R16_9']),
    );
  });
});
