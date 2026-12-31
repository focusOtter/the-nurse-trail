import Phaser from 'phaser';
import { registerPixelTextures } from '../game/textures';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload(): void {
    const concepts = [
      ['concept_title', '01-title-screen.webp'],
      ['concept_trail', '02-trail-view.webp'],
      ['concept_faker', '03-faker-check.webp'],
      ['concept_edible', '04-the-edible-incident.webp'],
    ];
    for (const [key, file] of concepts) {
      this.load.image(key, `${import.meta.env.BASE_URL}assets/concepts/${file}`);
    }
  }

  create(): void {
    registerPixelTextures(this);
    const fallback = this.time.delayedCall(600, () => this.scene.start('TitleScene'));
    void Promise.allSettled([
      document.fonts.load('16px "Press Start 2P"'),
      document.fonts.load('26px "VT323"'),
    ]).then(() => {
      if (!this.sys.isActive()) return;
      fallback.remove();
      this.scene.start('TitleScene');
    });
  }
}
