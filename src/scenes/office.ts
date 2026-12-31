import type Phaser from 'phaser';
import { bodyText, pixelText } from './shared';

const WOOD = 0x966246;

export function drawOffice(scene: Phaser.Scene, x: number, y: number, width: number, height: number): Phaser.GameObjects.Container {
  const room = scene.add.container(x, y).setSize(width, height);
  const g = scene.add.graphics();
  g.fillStyle(0xe5c7a3).fillRect(0, 0, width, height);
  g.lineStyle(1, 0xac8b79, 0.45);
  for (let row = 22; row < height - 118; row += 31) {
    g.lineBetween(0, row, width, row);
    for (let col = row % 2 * 23; col < width; col += 46) g.lineBetween(col, row - 30, col, row);
  }
  const floorY = height - 116;
  g.fillStyle(0x677898).fillRect(0, floorY - 10, width, 12);
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < Math.ceil(width / 48); col++) {
      g.fillStyle((row + col) % 2 === 0 ? 0x8594ae : 0xc1a69e)
        .fillRect(col * 48, floorY + row * 24, Math.min(48, width - col * 48), Math.min(24, 116 - row * 24));
    }
  }

  for (const sy of [86, 141]) {
    g.fillStyle(0x5b4953).fillRect(16, sy + 5, 166, 7);
    g.fillStyle(WOOD).fillRect(15, sy, 173, 8);
    g.fillStyle(0xc78958).fillRect(17, sy, 168, 3);
    g.fillStyle(0x626475).fillRect(31, sy + 11, 4, 13).fillRect(162, sy + 11, 4, 13);
  }
  for (const [bx, by, bw, color] of [[43, 54, 22, 0x70afc7], [74, 63, 34, 0x3263a1],
    [134, 57, 23, 0xe8e3d6], [38, 110, 38, 0xe8bc69], [97, 118, 40, 0x75a9c4]] as const) {
    g.fillStyle(0x70617a).fillRect(bx - 2, by - 1, bw + 4, 27);
    g.fillStyle(color).fillRect(bx, by, bw, 24);
    g.fillStyle(0xf3e2ca).fillRect(bx + 3, by + 6, bw - 6, 6);
  }
  const clockX = Math.round(width * 0.46);
  g.fillStyle(0x4f4150).fillCircle(clockX, 57, 27);
  g.fillStyle(0xf9ecce).fillCircle(clockX, 57, 22);
  g.lineStyle(3, 0x484055).lineBetween(clockX, 57, clockX - 8, 47).lineBetween(clockX, 57, clockX + 13, 57);

  const doorX = width - 116;
  g.fillStyle(0x604b50).fillRect(doorX, 48, 99, floorY - 42);
  g.fillStyle(0xad724f).fillRect(doorX + 5, 54, 88, floorY - 48);
  g.fillStyle(0x4b5a73).fillRect(doorX + 10, 83, 71, floorY - 77);
  g.fillStyle(0xe5c897).fillRect(doorX + 9, 60, 73, 18);

  g.fillStyle(0x6c7983).fillRect(164, height - 51, 6, 27).fillRect(width - 63, height - 51, 6, 27);
  g.fillStyle(0x415079).fillRect(148, height - 87, width - 188, 47);
  g.fillStyle(0xa9d6e7).fillRect(154, height - 91, width - 198, 35);
  g.fillStyle(0xe9f3e8).fillRect(width - 126, height - 86, 72, 25);
  g.lineStyle(2, 0x6884a4).strokeRect(0, 0, width, height);

  const sign = pixelText(scene, doorX + 46, 64, 'OFFICE', { color: '#5d4044', fontSize: '8px' }).setOrigin(0.5, 0);
  const supplies = [
    scene.add.image(44, 74, 'icon_tissues').setScale(1.5),
    scene.add.image(109, 74, 'icon_ice').setScale(1.4),
    scene.add.image(52, 128, 'icon_crackers').setScale(1.5),
    scene.add.image(117, 129, 'icon_bandaid').setScale(1.4),
  ];
  room.add([g, sign, ...supplies]);
  return room;
}

export function addSpeech(scene: Phaser.Scene, room: Phaser.GameObjects.Container, complaint: string): void {
  const speech = scene.add.graphics();
  speech.fillStyle(0x5f4c63).fillRoundedRect(134, 160, 264, 74, 6);
  speech.fillStyle(0xfaf2db).fillRoundedRect(136, 162, 260, 70, 5);
  speech.fillTriangle(307, 231, 341, 248, 327, 231);
  const words = bodyText(scene, 148, 170, complaint, { color: '#24223b', fontSize: '23px', wordWrap: { width: 236 } });
  room.add([speech, words]);
}
