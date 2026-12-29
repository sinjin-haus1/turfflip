import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { VideoStyle } from './schemas/video.schema';

@Injectable()
export class VideoGeneratorService {
  private readonly OUTPUT_DIR = path.join(process.cwd(), 'public', 'videos');

  constructor() {
    if (!fs.existsSync(this.OUTPUT_DIR)) {
      fs.mkdirSync(this.OUTPUT_DIR, { recursive: true });
    }
  }

  async generateVideo(
    beforeImageUrl: string,
    afterImageUrl: string,
    style: VideoStyle,
    aspectRatio: string,
    narrationUrl?: string,
  ): Promise<string> {
    console.log(`[VideoGenerator] Starting generation:
      Style: ${style}
      Aspect Ratio: ${aspectRatio}
      Before: ${beforeImageUrl}
      After: ${afterImageUrl}
      Narration: ${narrationUrl || 'none'}
    `);

    // Simulated video generation - in production, this would use FFmpeg
    // to stitch together images with text overlays and narration

    const outputFilename = `video_${Date.now()}.mp4`;
    const outputPath = path.join(this.OUTPUT_DIR, outputFilename);

    // Create a placeholder file to simulate video output
    fs.writeFileSync(outputPath, Buffer.from('placeholder-video'));

    // In production, FFmpeg command would look like:
    // ffmpeg -framerate 1/3 -i before.jpg -framerate 1/3 -i after.jpg \
    //   -i narration.mp3 -vf "scale=1080:1920" \
    //   -shortest -pix_fmt yuv420p output.mp4

    const videoUrl = `/videos/${outputFilename}`;
    console.log(`[VideoGenerator] Video generated: ${videoUrl}`);

    return videoUrl;
  }

  getTrendingCaption(style: VideoStyle, jobType: string, turfMaterial: string): string {
    const captionTemplates = {
      [VideoStyle.TURF_REVEAL]: [
        `From bare dirt to green in one install 🌱 #artificialturf #turfinstallation`,
        `This yard was mud. Now look at it 👀 #artificialturf #beforeandafter`,
        `Watch the whole backyard come together 🔥 #turfinstallation #satisfyingprocess`,
      ],
      [VideoStyle.DRONE_TRANSFORM]: [
        `Straight down, brown yard to green lawn 🚁 #artificialturf #backyardmakeover`,
        `Drone reveal of a full backyard build-out 🔥 #turfinstallation #artificialturf`,
        `From the air you can see the whole transformation 👀 #backyardmakeover #beforeandafter`,
      ],
      [VideoStyle.SEAM_DETAIL]: [
        `Close-up on that seam ✨ #turfinstallation #satisfyingprocess`,
        `Nobody else sees the detail work like this 👀 #artificialturf #beforeandafter`,
        `Hand rolled and locked in 🌱 #turfinstallation #artificialturf`,
      ],
      [VideoStyle.PET_FRIENDLY]: [
        `Turf that takes the dog runs 🐕 #petfriendlyturf #artificialturf`,
        `Soft on the paws, tough on the wear 👀 #artificialturf #dogtiktok`,
        `This yard is built for the dogs 🐾 #petfriendlyturf #turfinstallation`,
      ],
      [VideoStyle.BEFORE_AFTER]: [
        `Same yard. Brand new turf 👇 #beforeandafter #artificialturf`,
        `This one hit different 🔥 #turfinstallation #beforeandafter`,
        `Wait for it\u2026 😏 #artificialturf #backyardmakeover`,
      ],
      [VideoStyle.FULL_YARD_REVEAL]: [
        `Full yard reveal ✨ #artificialturf #turfinstallation`,
        `From dirt and dead grass to a whole new yard 🔥 #backyardmakeover #beforeandafter`,
        `Every square foot, one yard 🌟 #artificialturf #homeimprovement`,
      ],
    };

    const templates = captionTemplates[style] || captionTemplates[VideoStyle.BEFORE_AFTER];
    return templates[Math.floor(Math.random() * templates.length)];
  }
}
