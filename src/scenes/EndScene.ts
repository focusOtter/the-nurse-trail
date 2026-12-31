import Phaser from 'phaser';
import { audioManager } from '../game/audio';
import { DEATH_SCREENS, getSchoolDate, GRADE_CONFIGS, SUPPLY_CATALOG, SUPPLY_KEYS } from '../game/data';
import { gameState, leaderboardStore } from '../game/state';
import type { LeaderboardEntry } from '../game/types';
import { createButton, createMuteButton, drawRpgPanel, GREEN, PINK } from '../game/ui';
import { bindKeys, bodyText, drawPageFrame, pixelText, SUPPLY_ICONS } from './shared';

export class EndScene extends Phaser.Scene {
  constructor() { super('EndScene'); }

  create(): void {
    const state = gameState.state;
    if (state.status === 'playing') { this.scene.start('TitleScene'); return; }

    drawPageFrame(this);
    createMuteButton(this);
    const victory = state.status === 'won';
    if (victory) audioManager.playVictory();
    else audioManager.playGameOver();

    pixelText(this, 33, 34, victory ? 'YOU MADE IT!' : 'GAME OVER', {
      fontSize: '30px', color: victory ? '#f5c842' : '#ff779c',
    });
    const reason = state.deathReason ?? 'burnout';
    const subtitle = victory ? 'Last Day of School — June!' : reason === 'burnout' ? 'Burnout — Sanity hit zero' : DEATH_SCREENS[reason];
    bodyText(this, 33, 76, subtitle, {
      color: '#e4ebf5', fontSize: '24px', wordWrap: { width: 895 },
    });

    drawRpgPanel(this, 26, 127, 500, 433);
    pixelText(this, 45, 148, 'TRAIL REPORT', { fontSize: '15px', color: '#4fc3f7' });
    this.drawEmblem(victory);
    const stats = [
      ['Grade Level', GRADE_CONFIGS[state.gradeLevel].name],
      ['Final Date Reached', getSchoolDate(Math.max(1, state.week))],
      ['Sanity', `${state.sanity}%`],
      ['Reputation', String(state.reputation)],
      ['Fakers Caught', String(state.fakersCaught)],
    ] as const;
    for (const [i, [label, value]] of stats.entries()) {
      const y = 182 + 26 * i;
      bodyText(this, 46, y, label, { fontSize: '22px', color: '#b7cce6' });
      bodyText(this, 397, y, value, { fontSize: '22px' }).setOrigin(1, 0);
    }

    pixelText(this, 46, 327, 'REMAINING SUPPLIES', { fontSize: '10px', color: '#4fc3f7' });
    for (const [i, key] of SUPPLY_KEYS.entries()) {
      const x = i < 4 ? 49 : 257;
      const y = 351 + (i % 4) * 31;
      this.add.image(x + 8, y + 11, SUPPLY_ICONS[key]).setScale(1.2);
      bodyText(this, x + 23, y + 1, SUPPLY_CATALOG[key].name, { fontSize: '18px' });
      const countX = i < 4 ? x + 188 : 500;
      bodyText(this, countX, y - 1, String(state.supplies[key]), { fontSize: '22px', color: '#f5c842' }).setOrigin(1, 0);
    }
    this.add.rectangle(275, 488, 450, 1, 0x6583a5);
    pixelText(this, 46, 511, 'FINAL SCORE', { fontSize: '12px', color: '#f5c842' });
    bodyText(this, 503, 495, String(gameState.calculateScore()), { fontSize: '40px', color: '#f5c842' }).setOrigin(1, 0);

    this.drawLeaderboard(gameState.recordRun(leaderboardStore));
    const replay = (): void => { this.scene.start('TitleScene'); };
    createButton(this, 353, 574, 254, 49, 'Play Again', replay, { color: victory ? GREEN : PINK, fontSize: 14 });
    bindKeys(this, { Enter: replay, ' ': replay });
  }

  private drawEmblem(victory: boolean): void {
    if (victory) {
      this.add.image(456, 220, 'icon_school').setScale(5);
      return;
    }
    this.add.image(455, 220, 'icon_tombstone').setScale(5.85);
    this.add.rectangle(455, 264, 86, 6, 0x212a44);
  }

  private drawLeaderboard(rows: LeaderboardEntry[]): void {
    drawRpgPanel(this, 542, 127, 392, 433);
    pixelText(this, 562, 148, 'TOP NURSES', { fontSize: '15px', color: '#f5c842' });
    pixelText(this, 565, 182, 'RANK / NURSE', { fontSize: '9px', color: '#4fc3f7' });
    pixelText(this, 910, 182, 'SCORE', { fontSize: '9px', color: '#4fc3f7' }).setOrigin(1, 0);
    for (const [i, entry] of rows.entries()) {
      const y = 203 + i * 33;
      if (i % 2 === 0) this.add.rectangle(738, y + 13, 370, 29, 0x1c3154, 0.73);
      const name = entry.nurseName.length > 19 ? `${entry.nurseName.slice(0, 18)}…` : entry.nurseName;
      bodyText(this, 565, y, `${i + 1}. ${name}`, { fontSize: '22px' });
      bodyText(this, 908, y, String(entry.score), { fontSize: '23px', color: '#f5c842' }).setOrigin(1, 0);
    }
  }
}
