import Phaser from 'phaser';
import { audioManager } from '../game/audio';
import { SUPPLY_CATALOG, SUPPLY_KEYS } from '../game/data';
import { gameState } from '../game/state';
import type { FakerCase, FakerMove } from '../game/types';
import { createButton, createMuteButton, createTopHud, CYAN, drawRpgPanel, GOLD, PINK } from '../game/ui';
import { addSpeech, drawOffice } from './office';
import { bindKeys, bodyText, createModal, drawPageFrame, pixelText, signedDelta } from './shared';

const MOVES = [
  ['treat', '1. Treat', CYAN],
  ['sendBack', '2. Send Back', GOLD],
  ['rest10', '3. Rest 10 Mins', CYAN],
  ['askPoop', '4. Ask When Last Pooped', PINK],
] as const;

export class FakerCheckScene extends Phaser.Scene {
  private fakerCase?: FakerCase;
  private result?: string;
  private leaving = false;

  constructor() { super('FakerCheckScene'); }

  init(data: { fakerCase?: FakerCase }): void {
    this.fakerCase = data.fakerCase;
    this.result = undefined;
    this.leaving = false;
  }

  create(): void {
    if (!this.fakerCase) { this.scene.start('TrailScene'); return; }

    const encounter = this.fakerCase;
    drawPageFrame(this);
    createTopHud(this, gameState.state);
    createMuteButton(this);
    const office = drawOffice(this, 22, 82, 500, 365);
    const jess = this.add.image(75, 338, 'nurse_jess_smirk').setScale(3.35).setOrigin(0.5, 1);
    const variant = [...encounter.id].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 3;
    const student = this.add.image(355, 269, `student_${variant}`).setScale(2.7).setAngle(-76).setOrigin(0.5);
    office.add([jess, student]);
    addSpeech(this, office, encounter.complaint);

    drawRpgPanel(this, 540, 82, 398, 365);
    pixelText(this, 560, 105, '3-CLUE CARD', { color: '#f5c842', fontSize: '17px' });
    bodyText(this, 560, 134, encounter.studentName, { color: '#b1c9e4', fontSize: '25px' });
    const clues = [
      ['TIMING', encounter.clueTiming], ['PERFORMANCE', encounter.cluePerformance], ['RECORD', encounter.clueRecord],
    ];
    for (const [i, [label, value]] of clues.entries()) {
      const y = [168, 248, 356][i];
      pixelText(this, 560, y, label, { color: '#4fc3f7', fontSize: '11px' });
      bodyText(this, 560, y + 20, value, { fontSize: '22px', lineSpacing: -3, wordWrap: { width: 350 } });
    }

    drawRpgPanel(this, 22, 465, 916, 155);
    this.add.image(76, 535, 'nurse_portrait').setScale(3.3);
    pixelText(this, 126, 507, 'NURSE JESS', { color: '#ff69b4', fontSize: '10px' });
    bodyText(this, 126, 531, 'What’s the\nright move?', { fontSize: '23px' });
    for (const [index, [move, label, color]] of MOVES.entries()) {
      createButton(this, 259 + index % 2 * 326, 482 + Math.floor(index / 2) * 62, 316, 54, label,
        () => this.resolve(move), { color, fontSize: 11 });
    }
    bindKeys(this, {
      '1': () => this.resolve('treat'), '2': () => this.resolve('sendBack'), '3': () => this.resolve('rest10'),
      '4': () => this.resolve('askPoop'), Enter: () => this.continue(), ' ': () => this.continue(),
    });
  }

  private resolve(move: FakerMove): void {
    if (this.result || !this.fakerCase || gameState.state.status !== 'playing') return;

    const before = { ...gameState.state, supplies: { ...gameState.state.supplies } };
    const outcome = gameState.resolveFakerCase(this.fakerCase, move);
    const after = gameState.state;
    const sanity = after.sanity - before.sanity;
    const rep = after.reputation - before.reputation;
    const supplies = SUPPLY_KEYS.flatMap(key => {
      const delta = after.supplies[key] - before.supplies[key];
      return delta ? [`${SUPPLY_CATALOG[key].name} ${signedDelta(delta)}`] : [];
    });

    if (move === 'askPoop') audioManager.playPoopQuestion();
    else if (sanity + rep < 0 || after.deathReason) audioManager.playError();
    else audioManager.playSuccess();

    this.result = outcome.message;
    const modal = createModal(this, 'FAKER CHECK RESULT', 790, 357);
    modal.add(bodyText(this, 38, 84, outcome.message, { fontSize: '30px', wordWrap: { width: 710 } }));
    modal.add(pixelText(this, 38, 183, `SANITY: ${signedDelta(sanity)}   REP: ${signedDelta(rep)}`, { fontSize: '13px', color: '#4fc3f7' }));
    modal.add(bodyText(this, 38, 216, `Supplies: ${supplies.join('  /  ') || 'no change'}`, {
      fontSize: '26px', wordWrap: { width: 710 }, color: '#f5c842',
    }));
    modal.add(createButton(this, 506, 274, 244, 56, 'Continue', () => this.continue(), { color: GOLD }));
  }

  private continue(): void {
    if (!this.result || this.leaving) return;
    this.leaving = true;
    this.scene.start(gameState.state.status === 'playing' ? 'TrailScene' : 'EndScene', { message: this.result });
  }
}
