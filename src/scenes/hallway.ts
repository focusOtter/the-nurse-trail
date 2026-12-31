import Phaser from 'phaser';
import { getSchoolDate } from '../game/data';
import { NAVY_DARK } from '../game/ui';
import { bodyText, pixelText } from './shared';

const WIDTH = 916;
const HEIGHT = 356;
const AUTUMN = new Set(['Sep', 'Oct', 'Nov']);
const WINTER = new Set(['Jan', 'Feb']);
const SPRING = new Set(['Mar', 'Apr', 'May']);
type Season = 'autumn' | 'winter' | 'spring' | 'neutral';
type Graphics = Phaser.GameObjects.Graphics;

function floor(g: Graphics): void {
  const ys = [184, 197, 214, 235, 262, 296, 332, HEIGHT];
  const perspective = [0.18, 0.26, 0.36, 0.5, 0.67, 0.85, 1.05, 1.2];
  const x = (column: number, row: number): number => Math.round(532 + (column - 8) * 122 * perspective[row]);

  g.fillStyle(0xd7b09a).fillRect(0, ys[0], WIDTH, HEIGHT - ys[0]);
  for (let row = 0; row < ys.length - 1; row++) {
    for (let column = -16; column < 27; column++) {
      const palette = (column + row) % 2 === 0 ? [0x627d9a, 0x758eaa] : [0xd4af9d, 0xe1bca2];
      g.fillStyle(palette[Math.abs(column) % 3 === 0 ? 1 : 0]).fillPoints([
        { x: Phaser.Math.Clamp(x(column, row), 0, WIDTH), y: ys[row] },
        { x: Phaser.Math.Clamp(x(column + 1, row), 0, WIDTH), y: ys[row] },
        { x: Phaser.Math.Clamp(x(column + 1, row + 1), 0, WIDTH), y: ys[row + 1] },
        { x: Phaser.Math.Clamp(x(column, row + 1), 0, WIDTH), y: ys[row + 1] },
      ], true);
    }
  }
  g.fillStyle(0xfaf0cf, 0.26);
  for (const [x, y, w] of [[105, 306, 182], [514, 252, 124], [732, 320, 92]]) g.fillRect(x, y, w, 2);
}

function walls(g: Graphics): void {
  g.fillStyle(0xd9b295).fillRect(0, 0, WIDTH, 224);
  g.fillStyle(0x4f6087).fillRect(0, 184, WIDTH, 25);
  g.fillStyle(0x7988aa).fillRect(0, 180, WIDTH, 6);
  g.fillStyle(0x374465).fillRect(0, 205, WIDTH, 5);
  g.fillStyle(0x857381).fillPoints([{ x: 0, y: 0 }, { x: WIDTH, y: 0 }, { x: WIDTH, y: 68 }, { x: 546, y: 58 }, { x: 0, y: 104 }], true);
  g.lineStyle(2, 0x655972).lineBetween(0, 77, 550, 44);
  g.lineBetween(0, 38, 550, 36);
  for (let x = 0; x <= WIDTH; x += 152) g.lineBetween(x, 0, 546 + (x - 546) * 0.52, 65);
  for (const [x, y, w] of [[127, 27, 178], [400, 17, 120], [680, 22, 146]]) {
    g.fillStyle(0x746074).fillRect(x - 4, y - 3, w + 8, 16);
    g.fillStyle(0xffd892).fillRect(x, y, w, 10);
    g.fillStyle(0xffeed1).fillRect(x + 9, y + 2, w - 18, 4);
  }
  g.fillStyle(0x4d4660).fillPoints([
    { x: 0, y: 101 }, { x: 539, y: 59 }, { x: WIDTH, y: 67 },
    { x: WIDTH, y: 74 }, { x: 539, y: 66 }, { x: 0, y: 110 },
  ], true);
}

function lockers(g: Graphics): void {
  const colors = [0x49639b, 0x546da9, 0x4d659c, 0x5e77af];
  for (let i = 0; i < 11; i++) {
    const x = 37 + i * 40;
    const top = 133 - i * 3;
    const bottom = 257 - i * 4;
    g.fillStyle(0x2f3d68).fillRect(x - 2, top - 2, 42, bottom - top + 4);
    g.fillStyle(colors[i % colors.length]).fillRect(x, top, 38, bottom - top);
    g.fillStyle(0x7e93c1).fillRect(x + 2, top + 3, 1, bottom - top - 7);
    g.fillRect(x + 3, top + 3, 32, 2);
    g.fillStyle(0x28395e);
    for (let n = 0; n < 3; n++) g.fillRect(x + 8, top + 10 + n * 4, 22, 2);
    g.fillRect(x + 26, bottom - 34, 6, 14);
    g.fillStyle(0xc8d5e6).fillRect(x + 28, bottom - 31, 2, 8);
  }
}

function office(g: Graphics): void {
  g.fillStyle(0x614e5b).fillRect(499, 80, 104, 146);
  g.fillStyle(0xc78257).fillRect(504, 85, 96, 139);
  g.fillStyle(0xe6b67d).fillRect(509, 90, 85, 131);
  g.fillStyle(0x5e6c8c).fillRect(520, 101, 53, 59);
  g.fillStyle(0xacc8db).fillRect(524, 105, 45, 51);
  g.fillStyle(0x668fad).fillRect(528, 134, 37, 22);
  g.fillStyle(0xffe2a4).fillRect(577, 173, 12, 5);
  g.fillStyle(0x7b594d).fillRect(639, 104, 239, 69);
  g.fillStyle(0x725a85).fillRect(644, 109, 229, 59);
  g.fillStyle(0xf4daae).fillRect(652, 117, 213, 43);
  for (const x of [643, 871]) {
    g.fillStyle(0xffe087).fillRect(x, 107, 5, 5).fillRect(x, 165, 5, 5);
  }
  g.fillStyle(0x635264).fillRect(672, 194, 209, 10);
  g.fillStyle(0x847086).fillRect(672, 194, 209, 3);
  for (let x = 687; x < 858; x += 42) g.fillRect(x, 203, 8, 14);
}

export function createHallway(scene: Phaser.Scene, x: number, y: number): (week: number) => void {
  const hallway = scene.add.container(x, y);
  const background = scene.add.graphics();
  walls(background);
  floor(background);
  lockers(background);
  office(background);
  hallway.add(background);

  const officeSign = pixelText(scene, 758, 124, 'HEALTH OFFICE', { color: '#653447', fontSize: '13px' }).setOrigin(0.5, 0);
  const advisory = bodyText(scene, 758, 146, 'Nurse’s office • this way →', { color: '#65454a', fontSize: '18px' }).setOrigin(0.5, 0.5);
  hallway.add([officeSign, advisory]);

  const line = scene.add.container(0, 0);
  hallway.add(line);
  const people = [
    { sprite: 'student_2', x: 670, y: 260, scale: 2.1 },
    { sprite: 'student_1', x: 584, y: 276, scale: 2.35 },
    { sprite: 'student_0', x: 490, y: 296, scale: 2.6 },
    { sprite: 'nurse_jess', x: 380, y: 313, scale: 3.05 },
    { sprite: 'nurse_cart', x: 273, y: 322, scale: 3.25 },
  ];
  for (const [i, { sprite, x, y, scale }] of people.entries()) {
    const student = i < 3;
    line.add(scene.add.ellipse(x, y - 2, (student ? 22 : 32) * scale, 5 * scale, NAVY_DARK, 0.34));
    const image = scene.add.image(x, y, sprite).setScale(scale).setOrigin(0.5, 1).setFlipX(true);
    line.add(image);
    scene.tweens.add({ targets: image, y: '-=3', duration: 375 + i * 74, delay: i * 70, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }
  scene.tweens.add({ targets: line, x: -12, duration: 2050, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

  const weather = scene.add.graphics();
  hallway.add(weather);
  const frame = scene.add.graphics();
  frame.lineStyle(2, 0x7598bf).strokeRect(0, 0, WIDTH, HEIGHT);
  frame.lineStyle(2, NAVY_DARK).strokeRect(2, 2, WIDTH - 4, HEIGHT - 4);
  hallway.add(frame);

  let season: Season = 'neutral';
  const hues = {
    autumn: { wash: 0xd88b46, colors: [0xeeaf53, 0xbe5e46, 0xfae09a] },
    winter: { wash: 0x779bd6, colors: [0xe0f7ff, 0x8fdbf5, 0xbce6fb] },
    spring: { wash: 0x9aab74, colors: [0xffa7bd, 0xfad3d2, 0xf5e2ef] },
  };
  const animate = (time: number): void => {
    weather.clear();
    if (season === 'neutral') return;

    const { wash, colors } = hues[season];
    weather.fillStyle(wash, 0.11).fillRect(2, 2, WIDTH - 4, HEIGHT - 4);
    for (let i = 0; i < 23; i++) {
      const px = 8 + Math.floor((i * 117 + time * (0.01 + i % 4 * 0.006)) % (WIDTH - 21));
      const py = 8 + Math.floor((i * 67 + time * (0.014 + i % 5 * 0.009)) % (HEIGHT - 21));
      weather.fillStyle(colors[i % colors.length], 0.75).fillRect(px, py, season === 'autumn' ? 5 : 3, 3);
      if (season !== 'winter') weather.fillRect(px + 2, py + 3, 3, 2);
    }
    if (season === 'winter' && time % 2700 < 750) {
      weather.fillStyle(0xe2f4ff).fillRect(533, 199, 5, 2).fillRect(537, 194, 2, 4).fillRect(542, 201, 4, 2);
    }
  };
  scene.events.on(Phaser.Scenes.Events.UPDATE, animate);
  hallway.once(Phaser.GameObjects.Events.DESTROY, () => scene.events.off(Phaser.Scenes.Events.UPDATE, animate));

  return (week: number): void => {
    const month = getSchoolDate(Math.max(1, week)).slice(0, 3);
    season = WINTER.has(month) ? 'winter' : AUTUMN.has(month) ? 'autumn' : SPRING.has(month) ? 'spring' : 'neutral';
    advisory.setText(season === 'winter' ? 'FLU SEASON AHEAD' : 'Nurse’s office • this way →');
  };
}
