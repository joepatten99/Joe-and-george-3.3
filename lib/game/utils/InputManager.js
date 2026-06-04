/**
 * InputManager
 * ────────────
 * Centralises all key bindings.
 * Swap keys here without touching game logic.
 */
export default class InputManager {
  constructor(scene) {
    const { KeyCodes } = Phaser.Input.Keyboard

    this.keys = scene.input.keyboard.addKeys({
      left:   Phaser.Input.Keyboard.KeyCodes.LEFT,
      leftA:  Phaser.Input.Keyboard.KeyCodes.A,
      right:  Phaser.Input.Keyboard.KeyCodes.RIGHT,
      rightD: Phaser.Input.Keyboard.KeyCodes.D,
      up:     Phaser.Input.Keyboard.KeyCodes.UP,
      upW:    Phaser.Input.Keyboard.KeyCodes.W,
      space:  Phaser.Input.Keyboard.KeyCodes.SPACE,
      down:   Phaser.Input.Keyboard.KeyCodes.DOWN,
      downS:  Phaser.Input.Keyboard.KeyCodes.S,
      enter:  Phaser.Input.Keyboard.KeyCodes.ENTER,
      escape: Phaser.Input.Keyboard.KeyCodes.ESC,
    })
  }

  /**
   * Returns a normalised state object for the Player.
   * Everything downstream reads from this shape.
   */
  getState() {
    const k = this.keys
    return {
      left:   k.left.isDown   || k.leftA.isDown,
      right:  k.right.isDown  || k.rightD.isDown,
      jump:   k.up.isDown     || k.upW.isDown    || k.space.isDown,
      down:   k.down.isDown   || k.downS.isDown,
      enter:  Phaser.Input.Keyboard.JustDown(k.enter),
      escape: Phaser.Input.Keyboard.JustDown(k.escape),
    }
  }
}
