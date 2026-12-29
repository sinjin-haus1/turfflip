import { Injectable } from '@nestjs/common';

@Injectable()
export class TtsService {
  private readonly TURF_HOOKS = {
    turfReveal: [
      'This yard was mud and dirt. Watch what it is now.',
      'Same backyard. Brand new turf. Here it is.',
      'From bare dirt to green in one install.',
      'This is what a turf install looks like when it is done right.',
    ],
    droneTransform: [
      'Watch this yard from above.',
      'Straight down, brown yard to green lawn.',
      'Drone reveal of a full backyard build-out.',
      'From the air you can see the whole transformation.',
    ],
    seamDetail: [
      'This is the part nobody else does.',
      'Every seam hand-rolled and locked in.',
      'Look at that edge up close.',
      'Seams cut, blended, locked. That is how it is done.',
    ],
    petFriendly: [
      'Turf that takes the dog runs.',
      'Pet friendly, drains clean, stays green.',
      'This yard is built for the dogs.',
      'Soft on the paws, tough on the wear.',
    ],
    beforeAfter: [
      'Same yard. Different turf. Let us show you.',
      'This transformation took two days.',
      'Dirt and dead grass in, green and clean out.',
      'The neighbors will ask who did this.',
    ],
    fullYardReveal: [
      'Full yard reveal. Here it is.',
      'Every square foot, one yard.',
      'This is what a turf build looks like from start to finish.',
      'Full walkthrough of a backyard that was brought back to life.',
    ],
  };

  async generateTurfNarration(script: string, style: string): Promise<string> {
    const styleKey = style.toLowerCase().replace(/-/g, '');
    const hooks = this.TURF_HOOKS[styleKey] || this.TURF_HOOKS.beforeAfter;

    const narrationText = script || hooks[Math.floor(Math.random() * hooks.length)];

    console.log(`[TTS] Generating narration: ${narrationText}`);

    // In production this calls the ElevenLabs / OpenAI TTS API and returns an audio URL.
    return `https://turfflip-assets.com/narrations/${Date.now()}.mp3`;
  }

  getHookForStyle(style: string): string {
    const hooks =
      this.TURF_HOOKS[style as keyof typeof this.TURF_HOOKS] ||
      this.TURF_HOOKS.beforeAfter;
    return hooks[Math.floor(Math.random() * hooks.length)];
  }
}
