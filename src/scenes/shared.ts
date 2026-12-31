import Phaser from 'phaser';
import type { SupplyKey } from '../game/types';
import { CREAM, drawRpgPanel, GOLD, NAVY_DARK } from '../game/ui';

export const WIDTH = 960;
export const HEIGHT = 640;

export const SUPPLY_ICONS: Record<SupplyKey, string> = {
  icePacks: 'icon_ice', bandAids: 'icon_bandaid', tissues: 'icon_tissues', crackers: 'icon_crackers',
  juiceBoxes: 'icon_juice', thermCovers: 'icon_therm', gloves: 'icon_gloves',
};

type Style = Phaser.Types.GameObjects.Text.TextStyle;
type Text = Phaser.GameObjects.Text;

export function signedDelta(value: number): string {
  return value > 0 ? `+${value}` : String(value);
}

export function pixelText(scene: Phaser.Scene, x: number, y: number, value: string, style: Style = {}): Text {
  return scene.add.text(x, y, value, {
    fontFamily: '"Press Start 2P", monospace', fontSize: '16px', color: '#f4f7ff', ...style,
  });
}

export function bodyText(scene: Phaser.Scene, x: number, y: number, value: string, style: Style = {}): Text {
  return scene.add.text(x, y, value, {
    fontFamily: '"VT323", monospace', fontSize: '26px', color: '#f4f7ff', ...style,
  });
}

export function bindKeys(scene: Phaser.Scene, shortcuts: Record<string, () => void>): void {
  const onKey = (event: KeyboardEvent): void => {
    const { target } = event;
    if (!scene.sys.isActive() || event.repeat || event.ctrlKey || event.metaKey || event.altKey
      || (target instanceof HTMLElement && (target.matches('input, textarea, select') || target.isContentEditable))) return;

    const action = shortcuts[event.key];
    if (!action) return;
    event.preventDefault();
    action();
  };
  window.addEventListener('keydown', onKey);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => window.removeEventListener('keydown', onKey));
}

export function createModal(scene: Phaser.Scene, title: string, w: number, h: number): Phaser.GameObjects.Container {
  const x = Math.floor((WIDTH - w) / 2);
  const y = Math.floor((HEIGHT - h) / 2);
  const modal = scene.add.container(x, y).setDepth(950).setName(title);
  const shade = scene.add.rectangle(-x, -y, WIDTH, HEIGHT, NAVY_DARK, 0.88)
    .setOrigin(0).setInteractive();
  const frame = drawRpgPanel(scene, 0, 0, w, h);
  const heading = pixelText(scene, w / 2, 30, title, {
    fontSize: '20px', color: '#f5c842', align: 'center', wordWrap: { width: w - 54 },
  }).setOrigin(0.5, 0);
  modal.add([shade, frame, heading]);
  return modal;
}

export function drawPageFrame(scene: Phaser.Scene): void {
  const frame = scene.add.graphics();
  frame.fillStyle(NAVY_DARK).fillRect(0, 0, WIDTH, HEIGHT);
  frame.lineStyle(1, CREAM, 0.06);
  for (let y = 4; y < HEIGHT; y += 8) frame.lineBetween(0, y, WIDTH, y);
  frame.lineStyle(1, GOLD, 0.22).strokeRect(8.5, 8.5, WIDTH - 17, HEIGHT - 17);
}
