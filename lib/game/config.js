import { GAME_WIDTH, GAME_HEIGHT } from './constants'
import TitleScene from './scenes/TitleScene'
import HubScene from './scenes/HubScene'
import LoadingScene from './scenes/LoadingScene'
// CampaignScene is NOT listed here — it runs in its own separate Phaser
// instance inside CampaignOverlay.jsx (the left strip).
// It is imported dynamically by that component.

/**
 * createGameConfig
 * ────────────────
 * Returns a Phaser.Game config object.
 * Separate from instantiation so it can be
 * unit-tested or extended easily.
 *
 * @param {HTMLElement} parent - DOM element to mount canvas inside
 */
export function createGameConfig(parent) {
  return {
    type: Phaser.AUTO,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    parent,
    backgroundColor: '#000000',
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { y: 0 }, // per-body gravity set in Player
        debug: false,       // set true to see hitboxes
      },
    },
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    scene: [TitleScene, HubScene, LoadingScene],
    // Add Google Font for pixel-style text
    // The font is also loaded via <link> in _document.js
  }
}
