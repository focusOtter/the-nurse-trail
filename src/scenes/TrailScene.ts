import Phaser from 'phaser';
import { audioManager } from '../game/audio';
import { getSchoolDate, LANDMARKS, SUPPLY_CATALOG, SUPPLY_KEYS, TOTAL_WEEKS } from '../game/data';
import { gameState } from '../game/state';
import type { Pace, Tombstone, TrailEvent } from '../game/types';
import { createButton, createMuteButton, createTopHud, CYAN, drawRpgPanel, GOLD, GREEN, PINK } from '../game/ui';
import type { TopHud } from '../game/ui';
import { createHallway } from './hallway';
import { bindKeys, bodyText, createModal, drawPageFrame, pixelText, SUPPLY_ICONS } from './shared';

export interface TrailSceneData {
  message?: string;
}

const PACES: readonly Pace[] = ['steady', 'stressed', 'flu_hours'];
const PACE_INFO: Record<Pace, { label: string; help: string }> = {
  steady: { label: 'Steady', help: 'Pace tip: normal supply use and workload.' },
  stressed: { label: 'Stressed', help: 'Pace tip: save stock, lose sanity and reputation.' },
  flu_hours: { label: 'Flu Hours', help: 'Pace tip: use more stock to protect sanity.' },
};

const QUIET_WEEKS = [
  'You clear the last cot before final bell. For once, nobody needs a second ice pack.',
  'The waiting room settles. You find half a lunch break between bells.',
  'A few scrapes and sniffles, but nothing you and the cart couldn’t handle.',
  'Everyone makes it to final bell. One student even remembers to say thank you.',
] as const;

type Text = Phaser.GameObjects.Text;

export class TrailScene extends Phaser.Scene {
  private hud!: TopHud;
  private log!: Text;
  private weekLabel!: Text;
  private warning!: Text;
  private paceLabel!: Text;
  private paceHelp!: Text;
  private huntLabel!: Text;
  private setSeason!: (week: number) => void;
  private modal?: {
    layer: Phaser.GameObjects.Container;
    choices?: readonly (() => void)[];
    confirm?: () => void;
    dismissible?: boolean;
  };
  private transitioning = false;

  constructor() {
    super('TrailScene');
  }

  init(data: TrailSceneData): void {
    gameState.trailMessage = gameState.state.week === 0
      ? 'First bell. Set your pace, check the cart, and advance one week at a time.'
      : data.message || 'Back in the hallway. Another bell is about to ring.';
    this.transitioning = false;
    this.modal = undefined;
  }

  create(): void {
    drawPageFrame(this);
    this.hud = createTopHud(this, this.hudState());
    createMuteButton(this);
    this.setSeason = createHallway(this, 22, 80);

    drawRpgPanel(this, 22, 449, 916, 106);
    this.weekLabel = pixelText(this, 40, 464, '', { color: '#f5c842', fontSize: '11px' });
    this.paceHelp = bodyText(this, 920, 456, '', { color: '#a9c6e2', fontSize: '20px' }).setOrigin(1, 0);
    this.warning = pixelText(this, 40, 483, '', { color: '#ff98bf', fontSize: '9px' });
    this.log = bodyText(this, 40, 504, '', { fontSize: '21px', wordWrap: { width: 874 } });

    createButton(this, 22, 568, 219, 53, 'Advance Week', () => this.advance(), { color: GREEN, fontSize: 13 });
    this.paceLabel = this.dynamicButton(253, 219, () => this.cyclePace(), GOLD);
    createButton(this, 484, 568, 209, 53, 'Supplies', () => this.openInventory(), { color: CYAN, fontSize: 13 });
    this.huntLabel = this.dynamicButton(705, 233, () => this.hunt(), PINK);
    const confirm = (): void => {
      if (this.modal) this.modal.confirm?.();
      else this.advance();
    };
    bindKeys(this, {
      ' ': confirm, Enter: confirm,
      '1': () => this.modal?.choices?.[0]?.(),
      '2': () => this.modal?.choices?.[1]?.(),
      '3': () => this.modal?.choices?.[2]?.(),
      '4': () => this.modal?.choices?.[3]?.(),
      Escape: () => { if (this.modal?.dismissible) this.closeModal(); },
    });
    this.refresh();
  }

  private dynamicButton(x: number, width: number, action: () => void, color: number): Text {
    const button = createButton(this, x, 568, width, 53, '', action, { color });
    const label = bodyText(this, width / 2, 26, '', { fontSize: '26px' }).setOrigin(0.5);
    button.add(label);
    return label;
  }

  private hudState(): Readonly<typeof gameState.state> {
    const state = gameState.state;
    return state.week === 0 ? { ...state, week: 1 } : state;
  }

  private refresh(): void {
    const { week, pace, dodgeballSpike } = gameState.state;
    const date = getSchoolDate(Math.max(1, week));
    this.hud.updateState(this.hudState());
    this.setSeason(week);
    this.weekLabel.setText(week === 0 ? `${date.toUpperCase()} / FIRST BELL` : `${date.toUpperCase()} / WEEK ${week} OF ${TOTAL_WEEKS}`);
    this.log.setText(gameState.trailMessage);
    this.paceLabel.setText(`Pace: ${PACE_INFO[pace].label}`);
    this.paceLabel.parentContainer.setName(this.paceLabel.text);
    this.paceHelp.setText(PACE_INFO[pace].help);
    const cooldown = gameState.weeksUntilClosetHunt;
    this.huntLabel.setText(cooldown ? `Closet Hunt · ${cooldown}w` : 'Closet Hunt');
    this.huntLabel.parentContainer.setName(this.huntLabel.text);

    const warnings: string[] = [];
    if (LANDMARKS.some((landmark) => landmark.id === 'flu_season' && landmark.weeks.includes(week))) warnings.push('FLU SEASON GAUNTLET');
    if (dodgeballSpike) warnings.push('DODGEBALL SPIKE NEXT WEEK');
    if (gameState.pendingReminder) warnings.push('REMINDER WAVE PENDING');
    this.warning.setText(warnings.join('  /  '));
  }

  private get canAct(): boolean {
    return !this.modal && !this.transitioning && gameState.state.status === 'playing';
  }

  private advance(): void {
    if (!this.canAct) return;

    const encounter = gameState.advanceWeek();
    audioManager.playStep();
    if (this.finishIfNeeded()) return;

    switch (encounter.type) {
      case 'landmark':
        this.route('LandmarkScene', { landmark: encounter.landmark });
        return;
      case 'boss':
        this.route('EdibleIncidentScene', { landmark: encounter.landmark });
        return;
      case 'faker':
        this.route('FakerCheckScene', { fakerCase: encounter.fakerCase });
        return;
      case 'event':
        gameState.trailMessage = `This week at school: ${encounter.event.title}.`;
        this.openEvent(encounter.event);
        break;
      case 'tombstone':
        gameState.trailMessage = 'A marker by the office door tells a cautionary tale.';
        this.openTombstone(encounter.tombstone);
        break;
      case 'quiet':
        gameState.trailMessage = QUIET_WEEKS[(gameState.state.week - 1) % QUIET_WEEKS.length];
        break;
    }
    this.refresh();
  }

  private route(key: string, data: object): void {
    this.transitioning = true;
    this.scene.start(key, data);
  }

  private finishIfNeeded(): boolean {
    if (gameState.state.status === 'playing') return false;

    this.route('EndScene', { message: gameState.trailMessage });
    return true;
  }

  private cyclePace(): void {
    if (!this.canAct) return;

    const next = PACES[(PACES.indexOf(gameState.state.pace) + 1) % PACES.length];
    gameState.setPace(next);
    this.refresh();
  }

  private hunt(): void {
    if (!this.canAct) return;

    const found = gameState.huntCloset();
    if (found) {
      gameState.trailMessage = `${found.message} (${found.sanity} sanity)`;
      audioManager.playSuccess();
    } else {
      const remaining = gameState.weeksUntilClosetHunt;
      gameState.trailMessage = `The closet needs time to refill. Try again in ${remaining} ${remaining === 1 ? 'week' : 'weeks'}.`;
      audioManager.playError();
    }
    if (!this.finishIfNeeded()) this.refresh();
  }

  private openInventory(): void {
    if (!this.canAct) return;

    const modal = createModal(this, 'SUPPLY CLOSET', 720, 494);
    this.modal = { layer: modal, dismissible: true, confirm: () => this.closeModal() };
    const { supplies } = gameState.state;
    for (const [index, key] of SUPPLY_KEYS.entries()) {
      const y = 79 + index * 47;
      const { name, description } = SUPPLY_CATALOG[key];
      if (index % 2 === 0) modal.add(this.add.rectangle(360, y + 19, 654, 44, 0x1d3155, 0.6));
      const image = this.add.image(57, y + 20, SUPPLY_ICONS[key]).setScale(1.8);
      const item = bodyText(this, 84, y - 2, name, { fontSize: '25px' });
      const details = bodyText(this, 84, y + 22, description, { fontSize: '17px', color: '#b8cce3' });
      const quantity = bodyText(this, 656, y + 4, String(supplies[key]), { fontSize: '28px', color: '#f5c842' }).setOrigin(1, 0);
      modal.add([image, item, details, quantity]);
    }
    modal.add(createButton(this, 265, 418, 190, 52, 'CLOSE', () => this.closeModal()));
  }

  private openEvent(event: TrailEvent): void {
    const isReminder = event.id.endsWith('_reminders') || event.id === 'reminder_wave';
    const title = event.id === 'reminder_wave' ? `REMINDER WAVE: ${event.title.toUpperCase()}` : event.title.toUpperCase();
    const modal = createModal(this, title, 760, 366);
    const body = bodyText(this, 39, 78, event.description, { wordWrap: { width: 679 }, fontSize: '27px' });
    modal.add(body);
    const choices = event.choices.map(({ label, outcome }, i) => {
      const y = 148 + i * 62;
      const choose = (): void => {
        if (this.modal?.layer !== modal) return;
        gameState.applyOutcome(outcome);
        gameState.trailMessage = outcome.message;
        this.closeModal();
        if (gameState.state.status === 'playing') audioManager.playConfirm();
        this.refresh();
        this.openEventResult(outcome.message);
      };
      const shortcut = i < 4 ? `${i + 1}. ` : '';
      modal.add(createButton(this, 39, y, 682, 51, shortcut + label, choose, { fontSize: 11, color: isReminder ? CYAN : GOLD }).setName(label));
      return choose;
    });
    this.modal = { layer: modal, choices, confirm: choices.length === 1 ? choices[0] : undefined };
  }

  private openEventResult(message: string): void {
    const modal = createModal(this, 'EVENT RESULT', 760, 300);
    const confirm = (): void => {
      if (this.modal?.layer !== modal) return;
      this.closeModal();
      this.finishIfNeeded();
    };
    this.modal = { layer: modal, confirm };
    modal.add(bodyText(this, 39, 88, message, { fontSize: '27px', wordWrap: { width: 682 } }));
    modal.add(createButton(this, 231, 213, 298, 54, 'Continue', confirm));
  }

  private openTombstone(tombstone: Tombstone): void {
    const modal = createModal(this, 'A FALLEN NURSE', 694, 269);
    this.modal = { layer: modal, dismissible: true, confirm: () => this.closeModal() };
    const stone = this.add.image(88, 117, 'icon_tombstone').setScale(5);
    const epitaph = bodyText(this, 145, 88, tombstone.epitaph, { fontSize: '30px', wordWrap: { width: 502 } });
    modal.add([stone, epitaph]);
    modal.add(createButton(this, 198, 186, 298, 54, 'Continue', () => this.closeModal()));
  }

  private closeModal(): void {
    this.modal?.layer.destroy();
    this.modal = undefined;
  }
}
