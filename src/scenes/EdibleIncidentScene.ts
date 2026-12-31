import Phaser from 'phaser';
import { audioManager } from '../game/audio';
import { gameState } from '../game/state';
import { createButton, createMuteButton, createTopHud, CYAN, drawRpgPanel, GOLD, GREEN, PINK, RED } from '../game/ui';
import { drawOffice } from './office';
import { bindKeys, bodyText, createModal, drawPageFrame, pixelText, signedDelta } from './shared';

const DURATION_SECONDS = 45;
const TASKS = [
  { label: '1. Calm Twirling Student', gain: 20, status: 'You stay with the student and help her focus.' },
  { label: '2. Call Police / SRO', gain: 25, status: 'You relay the details to the school resource officer.' },
  { label: '3. Brief Principal', gain: 25, status: 'You give the principal one clear update at a time.' },
  { label: '4. Call Parents (3)', gain: 100 / 6, status: 'You work through the three emergency contacts.' },
] as const;

interface TaskState {
  progress: number;
  touchedAt: number;
}

type Text = Phaser.GameObjects.Text;

export class EdibleIncidentScene extends Phaser.Scene {
  private tasks: TaskState[] = [];
  private elapsed = 0;
  private stress = 12;
  private result?: string;
  private leaving = false;
  private timer!: Text;
  private stressLabel!: Text;
  private progressLabels: Text[] = [];
  private status!: Text;
  private meters!: Phaser.GameObjects.Graphics;
  private twirling!: Phaser.GameObjects.Image;
  private twirl?: Phaser.Tweens.Tween;

  constructor() { super('EdibleIncidentScene'); }

  init(): void {
    this.tasks = TASKS.map(() => ({ progress: 0, touchedAt: 0 }));
    this.elapsed = 0;
    this.stress = 12;
    this.result = undefined;
    this.leaving = false;
    this.progressLabels = [];
  }

  create(): void {
    drawPageFrame(this);
    createTopHud(this, gameState.state);
    createMuteButton(this);
    this.drawIncident();
    drawRpgPanel(this, 22, 497, 512, 123);
    pixelText(this, 41, 516, 'LATE-SPRING BOSS', { color: '#f5c842', fontSize: '12px' });
    this.status = bodyText(this, 41, 542,
      'Tap each task until its bar fills. Leaving a task alone raises stress.',
      { fontSize: '25px', wordWrap: { width: 471 } });

    drawRpgPanel(this, 550, 82, 388, 73);
    this.timer = bodyText(this, 744, 104, '', { fontSize: '24px', color: '#ff8594' }).setOrigin(0.5, 0);
    drawRpgPanel(this, 550, 164, 388, 71);
    pixelText(this, 568, 181, 'STRESS', { fontSize: '11px', color: '#ff69b4' });
    this.stressLabel = bodyText(this, 919, 171, '', { fontSize: '25px' }).setOrigin(1, 0);
    this.meters = this.add.graphics();

    const keys: Record<string, () => void> = { Enter: () => this.continue(), ' ': () => this.continue() };
    for (const [i, task] of TASKS.entries()) {
      const y = 245 + i * 93;
      const begin = (): void => this.work(i);
      createButton(this, 550, y, 388, 48, task.label, begin, { fontSize: 11, color: [PINK, CYAN, GOLD, GREEN][i] });
      this.progressLabels.push(bodyText(this, 927, y + 48, '', { fontSize: '22px' }).setOrigin(1, 0));
      keys[String(i + 1)] = begin;
    }
    bindKeys(this, keys);
    this.refresh();
    audioManager.playAlarm();
  }

  update(_time: number, delta: number): void {
    if (this.result) return;

    const seconds = delta / 1000;
    this.elapsed += seconds;
    const calm = this.tasks[0];
    if (calm.progress > 0 && calm.progress < 100 && this.elapsed - calm.touchedAt > 2.25) {
      calm.progress = Math.max(0, calm.progress - 3 * seconds);
    }
    const neglected = this.tasks.filter(task => task.progress < 100 && this.elapsed - task.touchedAt > 5).length;
    this.stress = Math.min(100, this.stress + (1.05 + neglected * 0.46) * seconds);
    this.refresh();
    if (this.elapsed >= DURATION_SECONDS || this.stress >= 100) this.finish(false);
  }

  private drawIncident(): void {
    const room = drawOffice(this, 22, 82, 512, 403);
    const principal = this.add.image(438, 189, 'principal').setScale(2.35).setOrigin(0.5, 1);
    const jess = this.add.image(79, 377, 'nurse_jess_phone').setScale(3.65).setOrigin(0.5, 1);
    const cotBack = this.add.image(337, 309, 'student_2').setScale(2.45).setOrigin(0.5, 1).setAngle(-10);
    const cotFront = this.add.image(412, 324, 'student_0').setScale(2.45).setOrigin(0.5, 1).setAngle(17);
    this.twirling = this.add.image(236, 344, 'student_1').setScale(3.45).setOrigin(0.5, 1);
    room.add([principal, cotBack, cotFront, this.twirling, jess]);
    room.add(pixelText(this, 257, 21, 'THE EDIBLE INCIDENT', {
      fontSize: '15px', color: '#632e48', stroke: '#fff0ce', strokeThickness: 2,
    }).setOrigin(0.5, 0));
    this.twirl = this.tweens.add({
      targets: this.twirling, x: 252, y: 337, angle: 23, scaleX: -3.45,
      duration: 410, yoyo: true, repeat: -1, ease: 'Sine.inOut',
    });
    this.tweens.add({ targets: [cotBack, cotFront], y: '-=3', duration: 380, yoyo: true, repeat: -1 });
    this.tweens.add({ targets: principal, x: 433, duration: 560, yoyo: true, repeat: -1 });
  }

  private work(index: number): void {
    if (this.result || gameState.state.status !== 'playing') return;

    const task = this.tasks[index];
    if (task.progress >= 100) return;
    if ((index === 1 || index === 3) && task.progress === 0) audioManager.playPhoneRing();
    task.progress = Math.min(100, task.progress + TASKS[index].gain);
    task.touchedAt = this.elapsed;
    this.stress = Math.max(0, this.stress - 1);
    this.status.setText(TASKS[index].status);
    if (task.progress >= 100) {
      audioManager.playConfirm();
      this.stress = Math.max(0, this.stress - 4);
      if (index === 0) {
        this.twirl?.stop();
        this.twirling.setPosition(273, 313).setAngle(6).setScale(2.8);
        this.status.setText('The twirling stops. She’s seated beside her friends.');
      } else if (index === 3) {
        this.status.setText('All three families are on their way.');
      }
    }
    this.refresh();
    if (this.tasks.every(task => task.progress >= 100)) this.finish(true);
  }

  private refresh(): void {
    const remaining = Math.max(0, Math.ceil(DURATION_SECONDS - this.elapsed));
    this.timer.setText(`PARENTS ARRIVING: 00:${String(remaining).padStart(2, '0')}`);
    this.stressLabel.setText(`${Math.floor(this.stress)} / 100`);
    this.meters.clear();
    const bar = (x: number, y: number, width: number, progress: number, color: number): void => {
      this.meters.fillStyle(0x172741).fillRect(x, y, width, 12);
      this.meters.fillStyle(color).fillRect(x, y, Math.floor(width * progress / 100), 12);
      this.meters.lineStyle(1, 0x6a86a8).strokeRect(x + 0.5, y + 0.5, width - 1, 11);
    };
    bar(568, 204, 352, this.stress, this.stress > 74 ? RED : this.stress > 43 ? GOLD : PINK);
    for (const [i, task] of this.tasks.entries()) {
      bar(563, 299 + i * 93, 307, task.progress, task.progress >= 100 ? GREEN : CYAN);
      this.progressLabels[i].setText(`${Math.floor(task.progress)}%`).setColor(task.progress >= 100 ? '#a4ecaa' : '#d3e4f6');
    }
  }

  private finish(success: boolean): void {
    if (this.result) return;
    const before = { ...gameState.state };
    this.result = success
      ? 'Boss Cleared! All three families were reached, and the students are safe.'
      : this.stress >= 100
        ? 'Chaos Overwhelmed You! Stress hit 100 before you could finish.'
        : 'Chaos Overwhelmed You! Parents arrived before the work was finished.';
    gameState.applyOutcome(success
      ? { reputation: 20, sanity: 10, scoreBonus: 500 }
      : { reputation: -15, sanity: -25 });
    if (success) audioManager.playVictory();
    else audioManager.playError();
    this.twirl?.stop();
    const after = gameState.state;
    const modal = createModal(this, success ? 'BOSS CLEARED!' : 'CHAOS OVERWHELMED YOU!', 810, 350);
    modal.add(bodyText(this, 39, 85, this.result, { fontSize: '29px', wordWrap: { width: 726 } }));
    modal.add(pixelText(this, 39, 176, `TASKS DONE: ${this.tasks.filter(task => task.progress === 100).length} / 4`, {
      color: '#4fc3f7', fontSize: '12px',
    }));
    modal.add(bodyText(this, 39, 211, `Sanity ${signedDelta(after.sanity - before.sanity)}   •   Rep ${signedDelta(after.reputation - before.reputation)}   •   Bonus score ${signedDelta(after.scoreBonus - before.scoreBonus)}`, {
      color: success ? '#b5edc1' : '#ff9aa8', fontSize: '26px',
    }));
    modal.add(createButton(this, 525, 270, 245, 54, 'Continue', () => this.continue(), { color: success ? GREEN : PINK }));
  }

  private continue(): void {
    if (!this.result || this.leaving) return;
    this.leaving = true;
    this.scene.start(gameState.state.status === 'playing' ? 'TrailScene' : 'EndScene', { message: this.result });
  }
}
