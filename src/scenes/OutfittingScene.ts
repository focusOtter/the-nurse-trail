import Phaser from 'phaser';
import { audioManager } from '../game/audio';
import { GRADE_CONFIGS, SUPPLY_CATALOG, SUPPLY_KEYS } from '../game/data';
import { gameState } from '../game/state';
import type { SupplyKey } from '../game/types';
import { createButton, createMuteButton, CYAN, drawRpgPanel, GOLD, GREEN, PINK } from '../game/ui';
import { bindKeys, bodyText, createModal, drawPageFrame, pixelText, SUPPLY_ICONS } from './shared';

export class OutfittingScene extends Phaser.Scene {
  private budget!: Phaser.GameObjects.Text;
  private message!: Phaser.GameObjects.Text;
  private quantities = new Map<SupplyKey, Phaser.GameObjects.Text>();
  private modal?: Phaser.GameObjects.Container;

  constructor() {
    super('OutfittingScene');
  }

  create(): void {
    this.modal = undefined;
    this.quantities.clear();
    drawPageFrame(this);
    createMuteButton(this);

    pixelText(this, 42, 34, 'AUGUST SUPPLY ORDER', { fontSize: '25px', color: '#f5c842' });
    bodyText(this, 42, 69, GRADE_CONFIGS[gameState.state.gradeLevel].name, { color: '#b9cce8' });
    pixelText(this, 880, 35, 'DISTRICT FUNDS LEFT', { color: '#4fc3f7', fontSize: '10px' }).setOrigin(1, 0);
    this.budget = bodyText(this, 880, 49, '', { color: '#f5c842', fontSize: '39px' }).setOrigin(1, 0);

    drawRpgPanel(this, 34, 108, 892, 416);
    for (const [x, caption] of [[91, 'SUPPLIES'], [471, 'PRICE'], [568, 'QTY'], [688, 'ADJUST ORDER']] as const) {
      pixelText(this, x, 126, caption, { fontSize: '10px', color: '#4fc3f7' });
    }

    for (const [index, key] of SUPPLY_KEYS.entries()) {
      const y = 147 + index * 52;
      const supply = SUPPLY_CATALOG[key];
      if (index % 2 === 0) this.add.rectangle(480, y + 23, 874, 50, 0x1d3155, 0.65);
      this.add.image(65, y + 23, SUPPLY_ICONS[key]).setScale(2);
      bodyText(this, 91, y + 1, supply.name, { fontSize: '26px' });
      bodyText(this, 91, y + 26, supply.description, { fontSize: '18px', color: '#adc0db' });
      bodyText(this, 471, y + 7, `$${supply.cost}`, { fontSize: '28px', color: '#f5c842' });
      this.quantities.set(key, bodyText(this, 580, y + 7, '', { fontSize: '28px' }).setOrigin(0.5, 0));

      for (const [x, label, qty, color] of [[628, '-', -1, PINK], [721, '+1', 1, CYAN], [814, '+5', 5, CYAN]] as const) {
        createButton(this, x, y + 2, 80, 44, label, () => this.adjust(key, qty), { color });
      }
    }

    this.message = bodyText(this, 41, 527, '', { fontSize: '21px', color: '#b8d4f4' });
    createButton(this, 34, 560, 113, 55, '< BACK', () => { if (!this.modal) this.scene.start('DifficultyScene'); }, { color: CYAN });
    createButton(this, 160, 560, 258, 55, 'Recommended Pack', () => {
      if (this.modal) return;
      gameState.applyRecommendedPack();
      this.refresh('Recommended quantities added where the budget allows.');
      audioManager.playConfirm();
    });
    createButton(this, 431, 560, 120, 55, 'Clear', () => {
      if (this.modal) return;
      gameState.clearSupplies();
      this.refresh('Order cleared. District funds refunded.');
    }, { color: PINK });
    createButton(this, 573, 560, 353, 55, 'Start September!', () => this.startSeptember(), { color: GREEN, fontSize: 15 });
    bindKeys(this, { Enter: () => this.startSeptember(), Escape: () => {
      if (this.modal) this.closeWarning();
      else this.scene.start('DifficultyScene');
    } });
    this.refresh('Plan for a full school year. Both breaks offer a restocking stipend.');
  }

  private adjust(key: SupplyKey, qty: number): void {
    if (this.modal) return;

    const success = qty < 0 ? gameState.sellSupply(key, -qty) : gameState.buySupply(key, qty);
    this.refresh(success ? '' : qty < 0 ? 'None of those supplies are in the order yet.' : 'Not enough district funds for that purchase.');
    if (!success) audioManager.playError();
  }

  private refresh(message: string): void {
    this.budget.setText(`$${gameState.state.budget}`);
    for (const [key, node] of this.quantities) node.setText(String(gameState.state.supplies[key]));
    this.message.setText(message);
  }

  private startSeptember(): void {
    if (this.modal) return;
    if (gameState.state.supplies.icePacks > 0) {
      this.depart();
      return;
    }

    const warning = createModal(this, 'NO ICE PACKS?', 620, 314);
    this.modal = warning;
    warning.add(bodyText(this, 38, 86,
      'The universal medicine is missing from your cart. If you advance without any ice packs, your trail ends.',
      { fontSize: '27px', wordWrap: { width: 544 } }));
    warning.add(createButton(this, 38, 230, 232, 54, 'Go Back', () => this.closeWarning(), { color: GOLD }));
    warning.add(createButton(this, 294, 230, 288, 54, 'Start Anyway', () => this.depart(), { color: PINK }));
  }

  private closeWarning(): void {
    this.modal?.destroy();
    this.modal = undefined;
  }

  private depart(): void {
    audioManager.playConfirm();
    this.scene.start('TrailScene');
  }
}
