import Phaser from 'phaser';

type Painter = (color: string, x: number, y: number, w?: number, h?: number) => void;
type Artwork = (rect: Painter) => void;
type PixelPalette = Record<string, string>;

const ink = '#101222';
const black = '#151622';
const charcoal = '#262936';
const seam = '#3a4051';
const cream = '#f4f7ff';
const pink = '#ff69b4';
const lavender = '#c49be8';
const tan = '#edac82';
const shadow = '#b96d53';
const hair = '#6b3b2b';
const gold = '#f5c842';
const red = '#e53935';
const blue = '#4fc3f7';

function pixels(rect: Painter, x: number, y: number, rows: readonly string[], palette: PixelPalette): void {
  rows.forEach((row, dy) => {
    for (let dx = 0; dx < row.length; dx++) {
      const color = palette[row[dx]];
      if (color) rect(color, x + dx, y + dy);
    }
  });
}

type NursePose = 'smile' | 'smirk' | 'phone';

function nurseHead(r: Painter, pose: NursePose): void {
  r(ink, 10, 2, 13, 1); r(ink, 8, 3, 17, 3); r(ink, 7, 6, 19, 4);
  r(charcoal, 10, 3, 12, 2); r(seam, 11, 3, 7); r(charcoal, 8, 6, 15, 3);
  r(seam, 12, 5, 1, 3); r(hair, 8, 10, 4, 9); r(hair, 22, 9, 3, 11);
  r(ink, 10, 10, 14, 7); r(ink, 12, 17, 10, 3);
  r(shadow, 11, 10, 12, 7); r(tan, 12, 10, 10, 7); r(tan, 13, 17, 8, 2);
  r(ink, 14, 7, 12, 3); r(ink, 24, 8, 4, 2); r(seam, 16, 7, 9);
  r(shadow, 10, 12, 2, 3); r(shadow, 22, 12, 2, 3);
  r('#f0997c', 12, 15, 2); r('#f0997c', 21, 15, 2); r(shadow, 16, 14, 2);
  if (pose === 'phone') {
    r(cream, 12, 11, 4, 3); r(cream, 19, 11, 4, 3);
    r(ink, 14, 11, 1, 2); r(ink, 20, 11, 1, 2); r('#71362f', 15, 15, 5, 3);
    r(cream, 16, 15, 3); r('#df7468', 17, 17, 2);
  } else if (pose === 'smirk') {
    r(hair, 12, 11, 4); r(hair, 19, 10, 3); r(hair, 19, 11);
    r(ink, 14, 12, 1, 2); r(ink, 20, 12, 1, 2);
    r('#71362f', 15, 16, 5); r('#71362f', 20, 15); r('#71362f', 16, 17, 3);
  } else {
    r(ink, 13, 12, 2); r(ink, 20, 12, 2); r(ink, 14, 13); r(ink, 20, 13);
    r('#71362f', 14, 15, 7, 2); r('#71362f', 15, 17, 5); r(cream, 15, 15, 5);
  }
}

function nurseBody(r: Painter, pose: NursePose): void {
  r(ink, 10, 18, 14, 3); r(ink, 7, 21, 19, 17); r(ink, 5, 24, 23, 12);
  r(black, 8, 21, 17, 17); r(charcoal, 9, 22, 4, 12); r(charcoal, 23, 22, 2, 13);
  r(shadow, 14, 17, 6, 6); r(tan, 15, 18, 4, 4);
  r(lavender, 13, 22, 9, 15); r(lavender, 14, 21, 7, 2); r('#a374c3', 20, 23, 2, 14);
  r(seam, 12, 24, 1, 12); r(seam, 22, 24, 1, 13); r('#85899b', 22, 27);
  r(pink, 13, 22, 1, 3); r(pink, 14, 25, 1, 3); r(pink, 15, 28, 1, 2);
  r(pink, 20, 22, 1, 4); r(pink, 19, 26, 1, 3); r(pink, 17, 29, 2, 2);
  r('#ab3c79', 16, 31, 4, 5); r(cream, 16, 32, 3, 3); r(blue, 16, 34, 2); r('#be852d', 20, 33, 1, 4);
  r(gold, 20, 34, 2); r(gold, 21, 36, 2);
  r(ink, 9, 37, 15, 9); r(charcoal, 10, 38, 5, 6); r(charcoal, 18, 38, 5, 6);
  r(ink, 8, 44, 8, 3); r(ink, 17, 44, 8, 3); r(seam, 8, 47, 8); r(seam, 17, 47, 8);
  if (pose === 'smirk') {
    r(ink, 6, 25, 5, 9); r(ink, 23, 24, 5, 8);
    r(charcoal, 7, 26, 3, 6); r(charcoal, 24, 25, 3, 5);
    r(ink, 9, 27, 17, 5); r(charcoal, 11, 29, 13, 2); r(tan, 10, 27, 4, 2);
    r(ink, 10, 31, 13, 3); r(seam, 11, 31, 10); r(tan, 21, 29, 4, 2); r(shadow, 22, 30, 3);
  } else if (pose === 'phone') {
    r(ink, 4, 15, 5, 13); r(ink, 25, 15, 5, 13);
    r(charcoal, 5, 17, 3, 10); r(charcoal, 26, 17, 3, 10);
    r(tan, 5, 12, 4, 6); r(tan, 25, 12, 4, 6);
    r(shadow, 5, 17, 3); r(shadow, 26, 17, 3);
  } else {
    r(seam, 6, 25, 2, 8); r(seam, 26, 25, 1, 8);
    r(shadow, 5, 34, 4, 4); r(tan, 6, 34, 3, 3); r(shadow, 24, 34, 4, 4); r(tan, 24, 34, 3, 3);
  }
}

function nurse(r: Painter, pose: NursePose): void {
  nurseBody(r, pose);
  nurseHead(r, pose);
  if (pose === 'phone') {
    r(black, 7, 10, 3, 7); r(black, 24, 10, 3, 7);
    r(blue, 8, 11, 1, 3); r(blue, 25, 11, 1, 3); r(tan, 6, 14, 2, 3); r(tan, 26, 14, 2, 3);
  }
}

function cart(r: Painter): void {
  r(ink, 3, 7, 30, 19); r(ink, 5, 4, 26, 3); r(ink, 9, 2, 18, 2);
  r('#cdb19a', 4, 7, 28, 10); r('#e5c8a8', 6, 5, 24, 3); r('#f7e3cb', 10, 3, 16, 2);
  r('#f7e3cb', 6, 8, 4, 7); r('#f5dec3', 15, 6, 4, 10); r('#f5dec3', 25, 6, 4, 10);
  r('#9f724d', 5, 15, 26, 3); r('#69412f', 5, 17, 26, 5);
  r(ink, 2, 18, 34, 12); r('#768093', 3, 19, 32, 9); r('#c4d0d7', 4, 19, 30); r('#47576e', 4, 26, 30, 4);
  r('#ebefe7', 5, 14, 10, 8); r('#b6bec3', 5, 20, 10, 2); r(red, 9, 15, 2, 6); r(red, 7, 17, 6, 2);
  r('#2b72ad', 17, 19, 7, 6); r(blue, 18, 18, 6, 5); r(cream, 19, 18, 4);
  r('#b86c44', 26, 21, 8, 4); r('#efb971', 26, 19, 8, 4); r(cream, 28, 20, 4);
  r('#2c3444', 34, 23, 5, 3); r('#9eabb9', 35, 23, 4);
  const wheel = ['..III..','.IWWWI.','IW.I.WI','IWIYIWI','IW.I.WI','.IWWWI.','..III..'];
  pixels(r, 5, 28, wheel, { I: ink, W: '#a76539', Y: gold });
  pixels(r, 26, 28, wheel, { I: ink, W: '#a76539', Y: gold });
}

interface StudentColors {
  skin: string; shade: string; hair: string; hoodie: string; hoodLight: string; hoodShade: string; jeans: string;
}

function student(r: Painter, variant: number): void {
  const { skin, shade, hair: studentHair, hoodie, hoodLight, hoodShade, jeans }: StudentColors = [
    { skin: '#ae694c', shade: '#784236', hair: '#39231d', hoodie: '#697386', hoodLight: '#9ba4ae', hoodShade: '#475367', jeans: '#33476a' },
    { skin: '#f4b98d', shade: '#b87859', hair: '#763b26', hoodie: '#e36fa3', hoodLight: '#ffa8cc', hoodShade: '#ae497f', jeans: '#574078' },
    { skin: '#d59a6b', shade: '#9c6348', hair: '#292b3b', hoodie: '#53a469', hoodLight: '#88cb84', hoodShade: '#337552', jeans: '#34455d' },
  ][variant];
  r(ink, 6, 2, 12, 11); r(ink, 7, 13, 10, 2);
  r(studentHair, 6, 3, 12, 5); r(studentHair, 8, 1, 8, 2); r(studentHair, 7, 5, 2, 7);
  if (variant === 0) { r('#604032', 7, 2, 2, 3); r('#604032', 10, 1, 5); r(studentHair, 16, 6, 2, 4); }
  if (variant === 1) { r(studentHair, 16, 4, 3, 11); r(studentHair, 17, 14, 3, 4); r('#9d5131', 16, 5, 1, 8); }
  if (variant === 2) { r(studentHair, 7, 1, 11, 3); r('#45465b', 8, 2, 8); r(studentHair, 14, 5, 4, 2); }
  r(shade, 9, 7, 7, 7); r(skin, 9, 7, 7, 5); r(skin, 10, 12, 5);
  r(ink, 10, 8); r(ink, 14, 8);
  if (variant === 2) { r(ink, 9, 7, 8); r(cream, 10, 8); r(cream, 15, 8); }
  if (variant === 1) { r('#71393b', 11, 11, 3, 2); } else { r(shade, 11, 11, 3); }
  r(ink, 5, 15, 14, 13); r(ink, 3, 18, 18, 7); r(hoodShade, 5, 16, 14, 9); r(hoodie, 7, 15, 10, 12);
  r(hoodLight, 8, 15, 2); r(hoodLight, 15, 15, 2); r(hoodLight, 10, 17, 1, 4); r(hoodLight, 14, 17, 1, 4);
  r(hoodShade, 9, 23, 7, 2); r(skin, 5, 24, 3, 2); r(skin, 16, 24, 3, 2);
  r(ink, 6, 27, 12, 7); r(jeans, 7, 28, 4, 5); r(jeans, 13, 28, 4, 5);
  r(ink, 5, 33, 7, 2); r(ink, 13, 33, 7, 2); r(cream, 5, 35, 7); r(cream, 13, 35, 7);
}

function principal(r: Painter): void {
  r(ink, 7, 2, 12, 14); r('#9197a0', 8, 2, 10, 4); r('#c2c6ca', 10, 2, 7, 2);
  r(shadow, 8, 6, 10, 9); r(tan, 9, 6, 8, 8); r(ink, 8, 7, 11, 4);
  r(cream, 9, 8, 3, 2); r(cream, 14, 8, 3, 2); r(ink, 11, 8); r(ink, 15, 8); r('#7d483e', 12, 12, 4);
  r(ink, 5, 16, 16, 18); r(ink, 3, 19, 20, 10); r('#202b44', 6, 17, 14, 15);
  r('#333f59', 6, 18, 3, 12); r('#333f59', 18, 18, 2, 13);
  r(cream, 10, 16, 7, 9); r(red, 13, 17, 2, 11); r('#982e36', 13, 21, 1, 7);
  r('#633c2e', 12, 23, 9, 8); r('#b97e52', 13, 23, 7, 7); r(cream, 14, 24, 5, 4); r('#aab4bc', 15, 22, 3, 2); r(tan, 20, 25, 3, 3);
  r(ink, 6, 33, 14, 8); r('#202b44', 7, 34, 4, 6); r('#202b44', 15, 34, 4, 6);
  r(black, 5, 40, 7, 3); r(black, 15, 40, 7, 3); r('#737785', 5, 43, 7); r('#737785', 15, 43, 7);
}

const heart = [
  '.OO..OO.', 'OxxOOxxO', 'OxhxxxxO', 'OxxxxxxO', '.OxxxxO.', '..OxxO..', '...OO...',
];
const iconArt: Record<string, Artwork> = {
  icon_ice: (r) => {
    r('#1c4f80', 3, 4, 10, 11); r('#1c4f80', 5, 2, 6, 2); r(blue, 4, 5, 8, 9); r('#a4eaff', 5, 3, 6, 2);
    r(cream, 7, 6, 2, 6); r(cream, 5, 8, 6, 2); r('#b8f0ff', 5, 6); r('#b8f0ff', 10, 11);
  },
  icon_bandaid: (r) => pixels(r, 2, 2, [
    '.........OO.', '........OttO', '.......OtttO', '......OtstO.',
    '.....OtpstO.', '....OtppstO.', '...OtppstO..', '..OtpstO....',
    '.OtsstO.....', 'OttttO......', 'OtttO.......', '.OOO........',
  ], { O: '#663b32', t: '#eab078', p: '#ffdcaa', s: '#c27c55' }),
  icon_tissues: (r) => {
    r('#1e6684', 2, 7, 12, 7); r(blue, 3, 8, 10, 5); r('#237ca0', 4, 9, 8, 1);
    r('#bfd7e7', 5, 3, 6, 6); r(cream, 5, 2, 3, 6); r(cream, 7, 4, 3, 5); r('#baf2fa', 4, 11, 4);
  },
  icon_crackers: (r) => {
    r('#8c4d31', 2, 5, 10, 10); r('#da873e', 3, 6, 8, 8); r('#975638', 5, 2, 9, 10); r('#f5ba5f', 6, 3, 7, 8);
    for (const x of [7, 10, 12]) { r('#9c5b37', x, 5); r('#9c5b37', x, 8); } r('#ffe5a3', 6, 3, 6);
  },
  icon_juice: (r) => {
    r('#981f47', 3, 5, 10, 10); r('#f27746', 4, 6, 8, 8); r('#eeac67', 4, 5, 8, 2); r(cream, 9, 1, 1, 5);
    r('#cddfed', 9, 1, 4); r('#ffe2a0', 5, 8, 6, 4); r(red, 7, 9, 2, 2); r('#488754', 8, 8);
  },
  icon_therm: (r) => {
    r('#354b73', 6, 1, 5, 12); r('#8dd6ef', 7, 2, 3, 10); r(cream, 7, 2, 1, 8); r(ink, 8, 4, 2, 3); r(gold, 8, 5); r('#cedcea', 8, 12, 1, 3);
  },
  icon_gloves: (r) => pixels(r, 2, 1, [
    '..L..L......', '..L..L.L....', '.LL.LL.L.L..', '.LLLLLLLLL..', '.LLLLLLLLLL.',
    '.LLLLLLLLLL.', 'S.LLLLLLLL..', 'SSLLLLLLLL..', 'SSSLLLLLL...', '.SSSLLLL....',
    '..SLLLLL....', '...LLLLL....', '...SSSSS....', '...SSSSS....',
  ], { L: '#89d8ee', S: '#4387b6' }),
  icon_heart_full: (r) => pixels(r, 4, 5, heart, { O: '#a82752', x: '#ef4f7d', h: '#ffb7c8' }),
  icon_heart_empty: (r) => pixels(r, 4, 5, heart, { O: '#635574', x: '#352744', h: '#352744' }),
  icon_tombstone: (r) => {
    r('#303348', 2, 13, 12, 2); r('#4a5067', 3, 5, 10, 8); r('#4a5067', 5, 2, 6, 3); r('#a3a9b4', 4, 5, 8, 7);
    r('#c9c8c9', 6, 3, 4, 2); r('#62697a', 7, 5, 2, 5); r('#62697a', 6, 6, 4);
  },
  icon_school: (r) => {
    r('#623e38', 1, 7, 14, 7); r('#c98958', 2, 8, 12, 5); r('#703b40', 2, 6, 12, 2); r('#703b40', 5, 4, 6, 3); r('#703b40', 7, 2, 2, 2);
    r(cream, 7, 5, 2, 2); r(gold, 3, 9, 2, 2); r(gold, 11, 9, 2, 2); r('#502f3e', 7, 10, 2, 4);
  },
  icon_sound_on: (r) => {
    speaker(r); r(blue, 10, 6, 1, 4); r(blue, 12, 4, 1, 2); r(blue, 13, 6, 1, 4); r(blue, 12, 10, 1, 2);
  },
  icon_sound_off: (r) => {
    speaker(r); for (let i = 0; i < 5; i++) { r(pink, 10 + i, 6 + i); r(pink, 14 - i, 6 + i); }
  },
};

function speaker(r: Painter): void {
  r(cream, 2, 6, 3, 4); r(cream, 5, 5, 1, 6); r(cream, 6, 4, 1, 8); r(cream, 7, 3, 1, 10); r(blue, 2, 9, 3);
}

export function registerPixelTextures(scene: Phaser.Scene): void {
  function register(key: string, width: number, height: number, art: Artwork): void {
    if (scene.textures.exists(key)) return;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) return;

    context.imageSmoothingEnabled = false;
    art((color, x, y, w = 1, h = 1) => {
      context.fillStyle = color;
      context.fillRect(x, y, w, h);
    });
    scene.textures.addCanvas(key, canvas)?.setFilter(Phaser.Textures.FilterMode.NEAREST);
  }

  register('nurse_jess', 32, 48, (r) => nurse(r, 'smile'));
  register('nurse_jess_smirk', 32, 48, (r) => nurse(r, 'smirk'));
  register('nurse_jess_phone', 32, 48, (r) => nurse(r, 'phone'));
  register('nurse_portrait', 24, 24, (r) => {
    const inset: Painter = (color, x, y, w, h) => r(color, x - 5, y, w, h);
    nurseBody(inset, 'smile');
    nurseHead(inset, 'smile');
  });
  register('nurse_cart', 40, 36, cart);
  for (let i = 0; i < 3; i++) register(`student_${i}`, 24, 36, (r) => student(r, i));
  register('principal', 26, 44, principal);
  for (const [key, artwork] of Object.entries(iconArt)) register(key, 16, 16, artwork);
}
