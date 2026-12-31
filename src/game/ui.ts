import Phaser from 'phaser';
import { audioManager } from './audio';
import { getSchoolDate, LANDMARKS, TOTAL_WEEKS } from './data';
import { registerPixelTextures } from './textures';
import type { GameState } from './types';

export const NAVY_BG = 0x0b193d;
export const NAVY_DARK = 0x070f26;
export const GOLD = 0xf5c842;
export const CREAM = 0xf4f7ff;
export const PINK = 0xff69b4;
export const CYAN = 0x4fc3f7;
export const RED = 0xe53935;
export const GREEN = 0x43a047;

const PIXEL_FONT = '"Press Start 2P", monospace';
const BODY_FONT = '"VT323", monospace';
const FRAME_BLUE = 0x7b9ac4;
const DISABLED = 0x7c879f;
const HUD_HEIGHT = 68;
const HUD_WIDTH = 960;
const BUTTON_MIN_HEIGHT = 40;

function cssColor(color: number): string {
  return `#${color.toString(16).padStart(6, '0')}`;
}

function paintPanel(graphics: Phaser.GameObjects.Graphics, w: number, h: number, fill: number, accent: number): void {
  graphics.clear();
  graphics.fillStyle(NAVY_DARK);
  graphics.fillRect(0, 0, w, h);
  graphics.fillStyle(fill);
  graphics.fillRect(4, 4, w - 8, h - 8);
  graphics.lineStyle(2, FRAME_BLUE);
  graphics.strokeRect(2, 2, w - 4, h - 4);
  graphics.lineStyle(1, CREAM, 0.9);
  graphics.strokeRect(4.5, 4.5, w - 9, h - 9);
  graphics.fillStyle(accent);
  for (const cx of [1, w - 7]) {
    for (const cy of [1, h - 7]) {
      graphics.fillRect(cx, cy + 1, 6, 4);
      graphics.fillRect(cx + 1, cy, 4, 6);
    }
  }
}

export function drawRpgPanel(
  scene: Phaser.Scene, x: number, y: number, w: number, h: number, fillColor = NAVY_BG,
): Phaser.GameObjects.Graphics {
  const panel = scene.add.graphics({ x, y });
  paintPanel(panel, w, h, fillColor, GOLD);
  return panel;
}

export interface ButtonOptions {
  color?: number;
  fontSize?: number;
  disabled?: boolean;
}

export function createButton(
  scene: Phaser.Scene, x: number, y: number, w: number, h: number, label: string,
  onClick: () => void, opts: ButtonOptions = {},
): Phaser.GameObjects.Container {
  const height = Math.max(BUTTON_MIN_HEIGHT, h);
  const button = scene.add.container(x, y).setName(label).setSize(w, height);
  const panel = scene.add.graphics();
  const text = scene.add.text(Math.floor(w / 2), Math.floor(height / 2), label, {
    fontFamily: PIXEL_FONT,
    fontSize: `${opts.fontSize ?? 12}px`,
    color: cssColor(opts.disabled ? DISABLED : CREAM),
    align: 'center',
    wordWrap: { width: Math.max(1, w - 16) },
  }).setOrigin(0.5);
  button.add([panel, text]);

  const accent = opts.disabled ? DISABLED : (opts.color ?? GOLD);
  const refresh = (tone: 'idle' | 'over' | 'down'): void => {
    paintPanel(panel, w, height, tone === 'down' ? 0x12254a : tone === 'over' ? 0x284269 : NAVY_BG, accent);
    text.setY(Math.floor(height / 2) + (tone === 'down' ? 1 : 0));
  };
  refresh('idle');
  if (opts.disabled) return button.setAlpha(0.65);

  const hitZone = scene.add.zone(0, 0, w, height).setOrigin(0).setInteractive({ useHandCursor: true });
  button.add(hitZone);
  let activePointer: number | undefined;
  hitZone.on('pointerover', () => refresh(activePointer === undefined ? 'over' : 'down'));
  hitZone.on('pointerout', () => {
    activePointer = undefined;
    refresh('idle');
  });
  hitZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
    if (activePointer === undefined) {
      activePointer = pointer.id;
      refresh('down');
    }
  });
  hitZone.on('pointerup', (pointer: Phaser.Input.Pointer) => {
    if (activePointer !== pointer.id) return;
    activePointer = undefined;
    refresh(pointer.wasTouch ? 'idle' : 'over');
    audioManager.playClick();
    onClick();
  });
  return button;
}

const muteButtons = new WeakMap<Phaser.Scene, Phaser.GameObjects.Container>();
const handledMuteKeys = new WeakSet<KeyboardEvent>();

export function createMuteButton(scene: Phaser.Scene): Phaser.GameObjects.Container {
  const existing = muteButtons.get(scene);
  if (existing) return existing;

  registerPixelTextures(scene);
  const size = 42;
  const toggle = (): void => {
    audioManager.toggleMute();
    refresh();
  };
  const button = createButton(scene, scene.scale.gameSize.width - size - 10, 13, size, size, '', toggle, { color: CYAN })
    .setDepth(1000);
  muteButtons.set(scene, button);

  const icon = scene.add.image(21, 21, 'icon_sound_on').setScale(1.5);
  button.addAt(icon, 1);
  let previousMute: boolean | undefined;
  const refresh = (): void => {
    const muted = audioManager.isMuted();
    if (muted === previousMute) return;

    previousMute = muted;
    icon.setTexture(muted ? 'icon_sound_off' : 'icon_sound_on');
    button.setName(muted ? 'Unmute audio (M)' : 'Mute audio (M)');
  };
  const onKey = (event: KeyboardEvent): void => {
    const target = event.target;
    if (handledMuteKeys.has(event) || event.repeat || event.ctrlKey || event.metaKey || event.altKey
      || (target instanceof HTMLElement && (target.matches('input, textarea, select') || target.isContentEditable))) return;
    handledMuteKeys.add(event);
    toggle();
  };
  refresh();
  scene.events.on(Phaser.Scenes.Events.UPDATE, refresh);
  scene.input.keyboard?.on('keydown-M', onKey);
  button.once(Phaser.GameObjects.Events.DESTROY, () => {
    scene.events.off(Phaser.Scenes.Events.UPDATE, refresh);
    scene.input.keyboard?.off('keydown-M', onKey);
    muteButtons.delete(scene);
  });
  return button;
}

export type TopHud = Phaser.GameObjects.Container & {
  updateState(state: Readonly<GameState>): void;
};

const ROAD_START = 527;
const ROAD_END = 881;
const MONTH_TICKS: readonly (readonly [string, number])[] = [
  ['SEP', 1], ['OCT', 5], ['DEC', 13], ['FEB', 20], ['APR', 27], ['JUN', TOTAL_WEEKS],
];

function roadPoint(week: number): { x: number; y: number } {
  const step = Phaser.Math.Clamp(week, 1, TOTAL_WEEKS) - 1;
  return {
    x: Math.round(ROAD_START + (ROAD_END - ROAD_START) * step / (TOTAL_WEEKS - 1)),
    y: 44 + Math.round(Math.sin(step * 0.74) * 5),
  };
}

export function createTopHud(scene: Phaser.Scene, state: Readonly<GameState>): TopHud {
  registerPixelTextures(scene);
  const hud = scene.add.container(0, 0).setSize(HUD_WIDTH, HUD_HEIGHT).setDepth(900);
  hud.add(drawRpgPanel(scene, 0, 0, HUD_WIDTH, HUD_HEIGHT, NAVY_DARK));
  const separators = scene.add.graphics();
  separators.fillStyle(FRAME_BLUE, 0.65);
  for (const x of [86, 189, 292, 390, 456, 519, 898]) separators.fillRect(x, 13, 1, 42);
  hud.add(separators);

  const text = (
    x: number, y: number, value: string, color: number, size: number, font: string, centered = false,
  ): Phaser.GameObjects.Text => {
    const node = scene.add.text(x, y, value, { fontFamily: font, color: cssColor(color), fontSize: `${size}px` });
    if (centered) node.setOrigin(0.5, 0);
    hud.add(node);
    return node;
  };
  const caption = (x: number, value: string, color: number): void => {
    text(x, 14, value, color, 8, PIXEL_FONT, true);
  };
  const readout = (x: number, color = CREAM): Phaser.GameObjects.Text => text(x, 29, '', color, 24, BODY_FONT, true);
  const icon = (x: number, y: number, texture: string, scale = 1): Phaser.GameObjects.Image => {
    const image = scene.add.image(x, y, texture).setScale(scale);
    hud.add(image);
    return image;
  };

  caption(46, 'DATE', GOLD);
  const date = readout(46);
  caption(138, 'ICE PACKS', CYAN);
  icon(111, 43, 'icon_ice', 1.5);
  const icePacks = readout(151);
  caption(241, 'BAND-AIDS', PINK);
  icon(209, 43, 'icon_bandaid', 1.5);
  const bandAids = readout(249);
  caption(341, 'SANITY', PINK);
  const sanity = text(341, 25, '', CREAM, 20, BODY_FONT, true);
  const hearts = Array.from({ length: 5 }, (_, i) => icon(310 + i * 15, 50, 'icon_heart_empty', 1.5));
  caption(423, 'REP', CYAN);
  const reputation = readout(423);
  caption(488, 'BUDGET', GOLD);
  const budget = readout(488);

  const route = scene.add.graphics();
  hud.add(route);
  for (let week = 1; week < TOTAL_WEEKS; week++) {
    const point = roadPoint(week);
    const next = roadPoint(week + 1);
    route.lineStyle(3, 0x6a4e36);
    route.lineBetween(point.x, point.y, next.x, next.y);
    route.fillStyle(0xc49460);
    route.fillRect(point.x, point.y - 1, 3, 2);
  }

  for (const landmark of LANDMARKS) {
    const { x, y } = roadPoint(landmark.weeks[0]);
    route.fillStyle(0xb4834e);
    route.fillRect(x - 3, y - 3, 7, 7);
    route.fillStyle(GOLD);
    route.fillRect(x - 1, y - 1, 3, 3);
  }
  for (const [month, week] of MONTH_TICKS) {
    text(roadPoint(week).x, 15, month, FRAME_BLUE, 8, PIXEL_FONT, true);
  }
  const marker = scene.add.graphics();
  marker.fillStyle(NAVY_DARK);
  marker.fillRect(-5, -8, 11, 9);
  marker.fillStyle(CREAM);
  marker.fillRect(-4, -7, 9, 3);
  marker.fillStyle(GOLD);
  marker.fillRect(-3, -4, 7, 2);
  marker.fillRect(-1, -2, 3, 3);
  hud.add(marker);

  let current = state;
  let displayed = '';
  const refresh = (): void => {
    const { supplies, sanity: score, reputation: rep, budget: money, week } = current;
    const signature = `${week}/${supplies.icePacks}/${supplies.bandAids}/${score}/${rep}/${money}`;
    if (signature === displayed) return;
    displayed = signature;

    date.setText(getSchoolDate(week));
    icePacks.setText(String(supplies.icePacks));
    bandAids.setText(String(supplies.bandAids));
    sanity.setText(`${score}%`);
    reputation.setText(String(rep));
    budget.setText(`$${money}`);
    for (let i = 0; i < hearts.length; i++) {
      hearts[i].setTexture(score > i * 20 ? 'icon_heart_full' : 'icon_heart_empty');
    }
    const { x, y } = roadPoint(week);
    marker.setPosition(x, y - 2);
  };
  const updateState = (next: Readonly<GameState>): void => {
    current = next;
    refresh();
  };

  refresh();
  scene.events.on(Phaser.Scenes.Events.UPDATE, refresh);
  hud.once(Phaser.GameObjects.Events.DESTROY, () => scene.events.off(Phaser.Scenes.Events.UPDATE, refresh));
  return Object.assign(hud, { updateState });
}
