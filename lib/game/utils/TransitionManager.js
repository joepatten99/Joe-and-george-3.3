/**
 * TransitionManager
 * ─────────────────
 * Handles screen fade transitions between scenes.
 * Call fadeOut() with a callback to execute at blackout peak.
 */
export default class TransitionManager {
  constructor(scene) {
    this.scene = scene
    const { width, height } = scene.scale

    this.overlay = scene.add
      .rectangle(width / 2, height / 2, width, height, 0x000000)
      .setDepth(100)
      .setAlpha(0)
  }

  /**
   * Fade to black, call onBlack at peak, then optionally fade in.
   * @param {object} opts
   * @param {number}   opts.duration   - fade-out ms (default 600)
   * @param {Function} opts.onBlack    - called at full black
   * @param {boolean}  opts.fadeIn     - fade back in after callback (default false)
   * @param {number}   opts.fadeInDuration
   */
  fadeOut({ duration = 600, onBlack, fadeIn = false, fadeInDuration = 400 } = {}) {
    this.scene.tweens.add({
      targets: this.overlay,
      alpha: 1,
      duration,
      ease: 'Quad.easeIn',
      onComplete: () => {
        if (onBlack) onBlack()
        if (fadeIn) {
          this.scene.time.delayedCall(100, () => {
            this.fadeIn({ duration: fadeInDuration })
          })
        }
      },
    })
  }

  fadeIn({ duration = 600 } = {}) {
    this.scene.tweens.add({
      targets: this.overlay,
      alpha: 0,
      duration,
      ease: 'Quad.easeOut',
    })
  }

  setBlack() {
    this.overlay.setAlpha(1)
  }
}
