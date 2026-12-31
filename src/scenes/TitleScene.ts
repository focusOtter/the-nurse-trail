import Phaser from 'phaser';
import { GRADE_CONFIGS } from '../game/data';
import { leaderboardStore } from '../game/state';
import { createButton, createMuteButton, CYAN, drawRpgPanel, GOLD, NAVY_DARK, PINK } from '../game/ui';
import { bindKeys, bodyText, createModal, drawPageFrame, pixelText } from './shared';

const RULES = [
  ['SUPPLIES', 'Spend the August budget on seven supplies. Restock at the two breaks; no ice packs ends the run.'],
  ['SANITY & REPUTATION', 'Sanity is your lifeline. Thoughtful care earns reputation, and reaching June earns a score bonus.'],
  ['PACE', 'Steady balances the load. Stressed saves stock but costs sanity and rep. Flu Hours uses more stock to protect sanity.'],
  ['FAKER CHECK', 'Read the timing, performance, and record. Treat, send back, rest 10 minutes, or ask when they last pooped.'],
  ['LANDMARKS', 'Cross the two busy days, resupply during breaks, and survive the January–February flu gauntlet.'],
  ['SPRING BOSS', 'The Edible Incident is timed. Juggle calls to the principal, police, and parents before time runs out.'],
] as const;
type TitleOverlay = 'instructions' | 'scores';

export class TitleScene extends Phaser.Scene {
  private modal?: Phaser.GameObjects.Container;
  private overlay?: TitleOverlay;

  constructor() {
    super('TitleScene');
  }

  create(): void {
    this.modal = undefined;
    this.overlay = undefined;
    drawPageFrame(this);
    this.drawTitleArt();

    pixelText(this, 701, 86, 'THE', { color: '#f5c842', fontSize: '27px' }).setOrigin(0.5, 0);
    pixelText(this, 701, 126, 'NURSE', { color: '#ff69b4', fontSize: '54px', stroke: '#591e58', strokeThickness: 6 })
      .setOrigin(0.5, 0).setShadow(4, 5, '#070f26', 0, true, true);
    pixelText(this, 701, 190, 'TRAIL', { color: '#4fc3f7', fontSize: '57px', stroke: '#204977', strokeThickness: 6 })
      .setOrigin(0.5, 0).setShadow(4, 5, '#070f26', 0, true, true);
    bodyText(this, 701, 267, 'Can you survive the school year?', {
      color: '#f5c842', fontSize: '24px', align: 'center', wordWrap: { width: 400 },
    })
      .setOrigin(0.5, 0);
    this.add.rectangle(701, 318, 388, 2, 0x3a5988);

    const start = (): void => { if (!this.modal) this.scene.start('DifficultyScene'); };
    const choices = [
      ['1. Start the School Year', start, GOLD],
      ['2. How to Play', () => this.openOverlay('instructions'), CYAN],
      ['3. Top Nurses', () => this.openOverlay('scores'), PINK],
    ] as const;
    for (const [i, [label, action, color]] of choices.entries()) {
      createButton(this, 491, 341 + i * 76, 420, 62, label, action, { color, fontSize: 14 });
    }
    pixelText(this, 701, 592, 'PRESS ENTER TO START', { color: '#91afd2', fontSize: '10px' }).setOrigin(0.5, 0);

    createMuteButton(this);
    bindKeys(this, {
      '1': start,
      '2': () => this.openOverlay('instructions'),
      '3': () => this.openOverlay('scores'),
      Enter: () => this.modal ? this.closeOverlay() : start(),
      Escape: () => this.closeOverlay(),
    });
  }

  private drawTitleArt(): void {
    drawRpgPanel(this, 24, 27, 433, 586);
    this.add.image(240, 320, 'concept_title').setDisplaySize(419, 562).setAlpha(0.7);
    const vignette = this.add.graphics();
    vignette.fillStyle(NAVY_DARK, 0.42).fillRect(31, 39, 419, 562);
    for (let i = 0; i < 10; i++) {
      vignette.fillStyle(NAVY_DARK, (10 - i) * 0.038);
      vignette.fillRect(31 + i * 6, 39, 6, 562);
      vignette.fillRect(444 - i * 6, 39, 6, 562);
      vignette.fillRect(31, 39 + i * 6, 419, 6);
      vignette.fillRect(31, 595 - i * 6, 419, 6);
    }
    this.add.ellipse(229, 572, 263, 24, NAVY_DARK, 0.85);
    const crew = this.add.container(104, 390);
    const jess = this.add.image(63, 170, 'nurse_jess').setScale(3.6).setOrigin(0.5, 1);
    const cart = this.add.image(162, 178, 'nurse_cart').setScale(3.2).setOrigin(0.5, 1);
    crew.add([jess, cart]);
    this.tweens.add({ targets: crew, x: 115, yoyo: true, repeat: -1, duration: 1350, ease: 'Sine.inOut' });
    this.tweens.add({ targets: [jess, cart], y: '-=3', yoyo: true, repeat: -1, duration: 440, ease: 'Sine.inOut' });
  }

  private openOverlay(kind: TitleOverlay): void {
    if (this.overlay === kind) return;
    this.closeOverlay();
    this.overlay = kind;
    const modal = createModal(this, kind === 'instructions' ? 'HOW TO PLAY' : 'TOP NURSES', 810, 506);
    this.modal = modal;

    if (kind === 'instructions') {
      for (const [i, [section, description]] of RULES.entries()) {
        const x = i < 3 ? 37 : 425;
        const y = 82 + i % 3 * 111;
        modal.add(pixelText(this, x, y, section, { color: '#4fc3f7', fontSize: '12px' }));
        modal.add(bodyText(this, x, y + 22, description, { fontSize: '24px', wordWrap: { width: 345 } }));
      }
    } else {
      const rows = leaderboardStore.getEntries();
      const headers = [[50, '#'], [92, 'NURSE'], [393, 'SCHOOL'], [609, 'WEEK'], [714, 'SCORE']] as const;
      for (const [x, label] of headers) {
        modal.add(pixelText(this, x, 78, label, { fontSize: '10px', color: '#4fc3f7' }));
      }
      for (const [i, entry] of rows.entries()) {
        const y = 103 + i * 30;
        if (i % 2 === 0) modal.add(this.add.rectangle(405, y + 13, 731, 27, 0x1d3155, 0.6));
        const name = entry.nurseName.length > 24 ? `${entry.nurseName.slice(0, 23)}…` : entry.nurseName;
        const columns = [[50, String(i + 1)], [92, name], [393, GRADE_CONFIGS[entry.gradeLevel].name],
          [609, String(entry.week)], [705, String(entry.score)]] as const;
        for (const [x, value] of columns) modal.add(bodyText(this, x, y, value, { fontSize: '24px' }));
      }
    }
    modal.add(createButton(this, 315, 429, 180, 54, 'CLOSE', () => this.closeOverlay(), { color: GOLD }));
  }

  private closeOverlay(): void {
    this.modal?.destroy();
    this.modal = undefined;
    this.overlay = undefined;
  }
}
