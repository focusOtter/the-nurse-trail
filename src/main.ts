import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { DifficultyScene } from './scenes/DifficultyScene';
import { EdibleIncidentScene } from './scenes/EdibleIncidentScene';
import { EndScene } from './scenes/EndScene';
import { FakerCheckScene } from './scenes/FakerCheckScene';
import { LandmarkScene } from './scenes/LandmarkScene';
import { OutfittingScene } from './scenes/OutfittingScene';
import { TitleScene } from './scenes/TitleScene';
import { TrailScene } from './scenes/TrailScene';
import './style.css';

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game-container',
  width: 960,
  height: 640,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  pixelArt: true,
  backgroundColor: '#0b193d',
  scene: [BootScene, TitleScene, DifficultyScene, OutfittingScene, TrailScene, FakerCheckScene, LandmarkScene, EdibleIncidentScene, EndScene],
});
