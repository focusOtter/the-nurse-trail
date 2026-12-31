import Phaser from 'phaser';
import { audioManager } from '../game/audio';
import { SUPPLY_CATALOG, SUPPLY_KEYS, TOMBSTONES } from '../game/data';
import { gameState } from '../game/state';
import type { LandmarkInfo, Outcome, SupplyKey } from '../game/types';
import { createButton, createMuteButton, createTopHud, CYAN, drawRpgPanel, GOLD, GREEN, PINK } from '../game/ui';
import { bindKeys, bodyText, createModal, drawPageFrame, pixelText, signedDelta, SUPPLY_ICONS } from './shared';

export class LandmarkScene extends Phaser.Scene {
  private landmark?: LandmarkInfo;
  private message = '';
  private canContinue = false;
  private leaving = false;

  constructor() { super('LandmarkScene'); }

  init(data: { landmark?: LandmarkInfo }): void {
    this.landmark = data.landmark;
    this.message = data.landmark?.outcome?.message ?? data.landmark?.description ?? '';
    this.canContinue = false;
    this.leaving = false;
  }

  create(): void {
    if (!this.landmark) { this.scene.start('TrailScene'); return; }
    if (this.landmark.id === 'last_day') { this.scene.start('EndScene'); return; }
    drawPageFrame(this);
    createTopHud(this, gameState.state);
    createMuteButton(this);

    switch (this.landmark.id) {
      case 'halloween':
      case 'field_day':
        this.showRiver(this.landmark);
        break;
      case 'winter_break':
      case 'spring_break':
        this.showFort(this.landmark);
        break;
      case 'flu_season':
        this.showFlu(this.landmark);
        break;
    }
  }

  private header(title: string, description: string): void {
    pixelText(this, 38, 88, title, { fontSize: '21px', color: '#f5c842' });
    bodyText(this, 38, 122, description, { fontSize: '23px', wordWrap: { width: 875 } });
  }

  private showRiver(landmark: LandmarkInfo): void {
    this.header(landmark.title.toUpperCase(), landmark.description);
    drawRpgPanel(this, 31, 175, 445, 400);
    const art = this.add.graphics({ x: 38, y: 182 });
    const field = landmark.id === 'field_day';
    art.fillStyle(field ? 0x7794ac : 0xb4786e).fillRect(0, 0, 431, 386);
    art.fillStyle(0xf1c386).fillCircle(340, 74, 25);
    art.fillStyle(field ? 0x6f9b70 : 0x957851).fillPoints([
      { x: 0, y: 167 }, { x: 75, y: 127 }, { x: 177, y: 156 }, { x: 266, y: 118 }, { x: 431, y: 145 },
      { x: 431, y: 386 }, { x: 0, y: 386 },
    ], true);
    const banks = [
      { x: 218, y: 149 }, { x: 266, y: 145 }, { x: 308, y: 192 }, { x: 212, y: 236 }, { x: 236, y: 282 },
      { x: 431, y: 332 }, { x: 431, y: 386 }, { x: 89, y: 386 }, { x: 120, y: 287 }, { x: 116, y: 222 }, { x: 234, y: 183 },
    ];
    art.fillStyle(0x3b6e8c).fillPoints(banks, true);
    art.fillStyle(0x7ab5c4);
    for (const [x, y, width] of [[241, 183, 35], [161, 232, 42], [151, 268, 54], [168, 328, 100], [284, 348, 92]]) {
      art.fillRect(x, y, width, 3);
      art.fillRect(x + 7, y + 5, width / 2, 2);
    }
    art.fillStyle(0x594757).fillRect(310, 116, 76, 54);
    art.fillStyle(0xd39e78).fillRect(316, 122, 64, 43);
    art.fillStyle(0x625076).fillTriangle(302, 125, 348, 100, 395, 125);
    art.fillStyle(0x663b42).fillRect(343, 145, 13, 20);
    this.add.image(108, 469, 'nurse_cart').setScale(2.25);
    this.add.image(141, 451, 'nurse_jess').setScale(1.85);
    pixelText(this, 48, 590, 'RIVER CROSSING', { color: '#91afd2', fontSize: '10px' });

    const labels = ['Fast and rough', 'Moderate supply cost', 'Safest, but you owe a favor'];
    const shortcuts: Record<string, () => void> = { Enter: () => this.continue(), ' ': () => this.continue() };
    for (const [i, choice] of (landmark.choices ?? []).entries()) {
      const y = 189 + i * 128;
      drawRpgPanel(this, 497, y, 427, 113);
      const costs = this.crossingCosts(choice.outcome);
      const affordable = gameState.state.budget + (choice.outcome.budget ?? 0) >= 0;
      const act = (): void => { if (affordable) this.cross(choice.outcome); };
      bodyText(this, 517, y + 13, labels[i], { fontSize: '21px', color: '#bdd2ee' });
      bodyText(this, 517, y + 35, costs, { fontSize: '19px', color: affordable ? '#f5c842' : '#ffa7bd' });
      createButton(this, 513, y + 61, 395, 44, choice.label, act, { fontSize: 11, color: [PINK, CYAN, GREEN][i], disabled: !affordable });
      shortcuts[String(i + 1)] = act;
    }
    bindKeys(this, shortcuts);
  }

  private crossingCosts(outcome: Outcome): string {
    const costs = SUPPLY_KEYS.flatMap(key => outcome.supplies?.[key]
      ? [`${SUPPLY_CATALOG[key].name} ${signedDelta(outcome.supplies[key])}`] : []);
    if (outcome.sanity) costs.push(`Sanity ${signedDelta(outcome.sanity)}`);
    if (outcome.budget) costs.push(`Budget ${signedDelta(outcome.budget)}`);
    if (outcome.reputation && outcome.reputation < 0) costs.push(`Rep ${signedDelta(outcome.reputation)}`);
    return costs.join('  /  ');
  }

  private cross(outcome: Outcome): void {
    if (this.canContinue || gameState.state.status !== 'playing') return;
    this.canContinue = true;
    this.message = outcome.message;
    gameState.applyOutcome(outcome);
    if (gameState.state.deathReason) audioManager.playError();
    else audioManager.playConfirm();

    const modal = createModal(this, 'CROSSING RESULT', 715, 276);
    modal.add(bodyText(this, 38, 91, outcome.message, { fontSize: '29px', wordWrap: { width: 640 } }));
    modal.add(createButton(this, 239, 187, 237, 55, 'Continue', () => this.continue()));
  }

  private showFort(landmark: LandmarkInfo): void {
    this.canContinue = true;
    this.header(landmark.title.toUpperCase(), landmark.outcome?.message ?? landmark.description);
    drawRpgPanel(this, 32, 168, 896, 387);
    pixelText(this, 50, 186, 'RESTOCK SUPPLIES', { fontSize: '14px', color: '#4fc3f7' });
    const funds = bodyText(this, 903, 181, '', { fontSize: '28px', color: '#f5c842' }).setOrigin(1, 0);
    const status = bodyText(this, 43, 562, 'Buy what you need before the next bell.', { fontSize: '21px', color: '#b8cce3' });
    const quantities = new Map<SupplyKey, Phaser.GameObjects.Text>();
    const refresh = (): void => {
      funds.setText(`District funds: $${gameState.state.budget}`);
      for (const [key, label] of quantities) label.setText(`On hand: ${gameState.state.supplies[key]}`);
    };

    for (const [index, key] of SUPPLY_KEYS.entries()) {
      const y = 216 + index * 46;
      const supply = SUPPLY_CATALOG[key];
      if (index % 2 === 0) this.add.rectangle(480, y + 23, 872, 43, 0x1d3155, 0.7);
      this.add.image(64, y + 24, SUPPLY_ICONS[key]).setScale(1.7);
      bodyText(this, 93, y + 7, supply.name, { fontSize: '25px' });
      bodyText(this, 497, y + 7, `$${supply.cost}`, { fontSize: '25px', color: '#f5c842' });
      quantities.set(key, bodyText(this, 573, y + 9, '', { fontSize: '23px' }));
      for (const [x, qty] of [[725, 1], [815, 5]] as const) {
        createButton(this, x, y + 2, 80, 40, `+${qty}`, () => {
          if (this.leaving) return;
          if (gameState.buySupply(key, qty)) {
            status.setText(`Added ${qty} × ${supply.name} to the cart.`);
            refresh();
          } else {
            status.setText('Not enough district funds for that order.');
            audioManager.playError();
          }
        }, { color: CYAN });
      }
    }
    createButton(this, 684, 565, 244, 53, 'Continue the Trail', () => this.continue(), { fontSize: 12, color: GREEN });
    refresh();
    bindKeys(this, { Enter: () => this.continue(), ' ': () => this.continue() });
  }

  private showFlu(landmark: LandmarkInfo): void {
    this.canContinue = true;
    this.header('FLU SEASON AHEAD — JAN/FEB GAUNTLET', landmark.description);
    const g = this.add.graphics({ x: 35, y: 175 });
    g.fillStyle(0x5b6d91).fillRect(0, 0, 890, 301);
    g.fillStyle(0xdce4eb).fillCircle(697, 57, 26);
    for (const [x, y, w, h] of [[24, 80, 272, 172], [195, 22, 348, 237], [417, 63, 388, 209], [666, 109, 222, 137]]) {
      g.fillStyle(0x39486c).fillTriangle(x, y + h, x + w / 2, y, x + w, y + h);
      g.fillStyle(0xcaddeb).fillPoints([
        { x: x + w / 2, y }, { x: x + w * 0.66, y: y + h * 0.33 },
        { x: x + w * 0.57, y: y + h * 0.29 }, { x: x + w * 0.53, y: y + h * 0.41 },
        { x: x + w * 0.43, y: y + h * 0.28 }, { x: x + w * 0.34, y: y + h * 0.34 },
      ], true);
    }
    g.fillStyle(0xdce4eb).fillRect(0, 248, 890, 53);
    g.fillStyle(0x9196ab).fillPoints([
      { x: 437, y: 243 }, { x: 464, y: 243 }, { x: 578, y: 301 }, { x: 367, y: 301 },
    ], true);
    g.fillStyle(0xe7f4ff);
    for (let i = 0; i < 74; i++) g.fillRect((i * 127) % 886, (i * 73) % 263, i % 3 + 2, 2);
    this.add.image(480, 451, 'nurse_cart').setScale(1.5);
    this.add.image(76, 520, 'icon_tombstone').setScale(3.2);
    bodyText(this, 113, 507, TOMBSTONES[0].epitaph, { fontSize: '25px', color: '#c1d7eb' });
    createButton(this, 580, 557, 345, 58, 'Brace for Flu Season', () => this.continue(), { fontSize: 13 });
    bindKeys(this, { Enter: () => this.continue(), ' ': () => this.continue() });
  }

  private continue(): void {
    if (!this.canContinue || this.leaving) return;
    this.leaving = true;
    this.scene.start(gameState.state.status === 'playing' ? 'TrailScene' : 'EndScene', { message: this.message });
  }
}
