import Phaser from 'phaser';
import { GRADE_CONFIGS } from '../game/data';
import { gameState } from '../game/state';
import type { GradeLevel } from '../game/types';
import { createButton, createMuteButton, CYAN, GOLD, GREEN, PINK } from '../game/ui';
import { bindKeys, bodyText, drawPageFrame, pixelText } from './shared';

const GRADES = [
  { key: 'elementary', badge: 'EASY', color: GREEN, details: 'Easy faker clues and gentle supply drain.' },
  { key: 'middle', badge: 'NORMAL / DEFAULT', color: GOLD, details: 'Jess’s school. Maximum drama, edibles, and contraband.' },
  { key: 'high', badge: 'HARD', color: PINK, details: 'Sports injuries, bigger kids, and bigger problems.' },
] as const;

export class DifficultyScene extends Phaser.Scene {
  constructor() {
    super('DifficultyScene');
  }

  create(): void {
    drawPageFrame(this);
    createMuteButton(this);
    pixelText(this, 40, 42, 'CHOOSE YOUR SCHOOL', { fontSize: '28px', color: '#f5c842' });
    bodyText(this, 40, 88, 'Your district budget and the waiting room depend on it.');
    for (const [index, { key, badge, color, details }] of GRADES.entries()) {
      const config = GRADE_CONFIGS[key];
      const y = 144 + index * 125;
      createButton(this, 39, y, 882, 104, '', () => this.select(key), { color }).setName(config.name);
      const tint = `#${color.toString(16).padStart(6, '0')}`;
      pixelText(this, 61, y + 19, `${index + 1}. ${config.name}`, { color: tint, fontSize: '18px' });
      bodyText(this, 61, y + 54, details, { fontSize: '25px' });
      pixelText(this, 884, y + 23, badge, { fontSize: '9px', color: tint }).setOrigin(1, 0);
      bodyText(this, 884, y + 49, `$${config.budget} budget`, { fontSize: '28px' }).setOrigin(1, 0);
    }
    createButton(this, 39, 545, 162, 58, '< BACK', () => this.scene.start('TitleScene'), { color: CYAN });
    bindKeys(this, {
      '1': () => this.select('elementary'), '2': () => this.select('middle'), '3': () => this.select('high'),
      Enter: () => this.select('middle'), Escape: () => this.scene.start('TitleScene'),
    });
  }

  private select(grade: GradeLevel): void {
    gameState.newGame(grade);
    this.scene.start('OutfittingScene');
  }
}
