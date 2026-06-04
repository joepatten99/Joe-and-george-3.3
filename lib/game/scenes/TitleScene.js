import { SCENES, ASSETS } from '../constants'
import TransitionManager from '../utils/TransitionManager'

/**
 * TitleScene — bug fix pass
 * ─────────────────────────
 * The title screen is a single flat composite image (arcade cabinet + 
 * baked-in characters, title, clouds). We cannot animate individual
 * elements without separate asset layers.
 *
 * What we CAN do without new assets:
 *   - Float the entire image very gently (subtle vertical drift)
 *   - Very slight scale breathe on the whole image
 *   - Pulse the "Press Enter" text strip
 *
 * FUTURE ASSETS NEEDED FOR INDEPENDENT ANIMATION:
 *   See bottom of this file.
 */
export default class TitleScene extends Phaser.Scene {
  constructor() {
    super({ key: SCENES.TITLE })
  }

  preload() {
    this.load.image(ASSETS.TITLE_BG, '/assets/ui/title-screen.png')
  }

  create() {
    const { width, height } = this.scale

    // ── Background image ──────────────────────
    this.bg = this.add.image(width / 2, height / 2, ASSETS.TITLE_BG)
    const baseScale = Math.max(width / this.bg.width, height / this.bg.height)
    this.bg.setScale(baseScale)

    // ── Subtle whole-image float ──────────────
    // The entire image drifts up by 6px and back — slow, barely noticeable.
    // This is the only animation possible without separate asset layers.
    this.tweens.add({
      targets:  this.bg,
      y:        height / 2 - 6,
      duration: 3000,
      yoyo:     true,
      repeat:   -1,
      ease:     'Sine.easeInOut',
    })

    // ── "Press Enter to Start" pulse ──────────
    // Black rect over the baked text dims/reveals it — creates a clean flash
    // without drawing any text on top of the artwork.
    // Position tuned to sit over the text in the image (~85% down the screen).
    const stripY = height * 0.838
    const stripH = height * 0.065
    this.textStrip = this.add.rectangle(
      width / 2, stripY,
      width * 0.55, stripH,
      0x000000, 0
    ).setDepth(5)

    this.tweens.add({
      targets:  this.textStrip,
      alpha:    0.55,
      duration: 650,
      yoyo:     true,
      repeat:   -1,
      ease:     'Sine.easeInOut',
    })

    // ── Transition ────────────────────────────
    this.transition = new TransitionManager(this)

    // ── Input ─────────────────────────────────
    this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER)
    this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE)
    this.started  = false
    this.input.once('pointerdown', () => this._startGame())
  }

  update() {
    if (this.started) return
    if (Phaser.Input.Keyboard.JustDown(this.enterKey) ||
        Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
      this._startGame()
    }
  }

  _startGame() {
    if (this.started) return
    this.started = true
    this.transition.fadeOut({
      duration: 500,
      onBlack:  () => this.scene.start(SCENES.LOADING, { destination: 'hub' }),
    })
  }
}

/*
 * ─────────────────────────────────────────────────────────────
 *  FUTURE ASSETS NEEDED FOR INDEPENDENT TITLE ANIMATION
 * ─────────────────────────────────────────────────────────────
 *
 *  To animate Joe, George, clouds and title independently, provide
 *  these as separate PNG files (all with transparent backgrounds):
 *
 *  title-bg-static.png   — The arcade cabinet frame + sky background only.
 *                          No characters, no title text, no clouds.
 *                          Same dimensions as current title-screen.png.
 *
 *  title-logo.png        — "JOE & GEORGE" logo only, transparent bg.
 *                          Can be floated up/down independently.
 *
 *  title-joe.png         — Joe character sprite as he appears on the title
 *                          screen (larger, facing right). Transparent bg.
 *
 *  title-george.png      — George character sprite as on title screen.
 *                          Transparent bg.
 *
 *  title-cloud-1.png     — Left cloud cluster. Transparent bg.
 *  title-cloud-2.png     — Right cloud cluster. Transparent bg.
 *
 *  With these files, each element can be placed and tweened independently
 *  with breathing, floating, and drift animations.
 * ─────────────────────────────────────────────────────────────
 */
