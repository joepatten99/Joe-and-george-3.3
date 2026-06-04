import { PLAYER, ASSETS } from '../constants'

/**
 * Player — Phase 2
 * ─────────────────
 * Uses real Joe / George pixel art sprites.
 * Sprites are proper RGBA transparent PNGs — no blend mode tricks needed.
 *
 * To swap sprites later:
 *   Replace the image files at:
 *     /public/assets/sprites/joe.png    (no glasses)
 *     /public/assets/sprites/george.png (glasses)
 *   Files must be RGBA PNG with transparent backgrounds.
 *   Keep filenames and the code needs no changes.
 *
 * Squash/stretch on jump and land: applied to the sprite image.
 */
export default class Player {
  constructor(scene, x, y, character) {
    this.scene     = scene
    this.character = character

    // ── Physics body (invisible rectangle) ────
    // Sized to match the visible character silhouette, not the full image
    const body = scene.add.rectangle(x, y, PLAYER.WIDTH, PLAYER.HEIGHT, 0x000000, 0)
    body.setDepth(10)
    scene.physics.add.existing(body)
    body.body.setMaxVelocityY(PLAYER.MAX_FALL_SPEED)
    this.sprite = body  // "sprite" is the physics body for collision purposes

    // ── Visual sprite (image, synced to body) ─
    const assetKey = character === 'joe' ? ASSETS.PLAYER_JOE : ASSETS.PLAYER_GEORGE
    this.image = scene.add.image(x, y, assetKey)
    this.image.setDepth(10)
    // Sprites are now proper transparent PNGs — no blend mode needed.
    // (Previously used SCREEN blend to remove black backgrounds; replaced
    //  by converting sprites to RGBA in Phase 2 quality check.)

    // Display height at 110px — readable at hub zoom 0.72 (~79px on screen)
    // which matches the scale of the world platforms.
    const DISPLAY_HEIGHT = 110
    const srcH = this.image.height
    const scale = DISPLAY_HEIGHT / srcH
    this.image.setScale(scale)

    // Update physics body height to match rendered sprite
    // (width proportional)
    const DISPLAY_WIDTH = Math.round(this.image.width * scale)

    // ── Name label ────────────────────────────
    this.label = scene.add.text(x, y, character.toUpperCase(), {
      fontSize:        '10px',
      fontFamily:      '"Press Start 2P", monospace',
      color:           character === 'joe' ? '#aaccff' : '#ffcc88',
      stroke:          '#000000',
      strokeThickness: 3,
    }).setOrigin(0.5, 1).setDepth(11)

    // ── Movement state ────────────────────────
    this.coyoteTimer     = 0
    this.jumpBuffer      = 0
    this.jumpHeld        = false
    this.facingRight     = true
    this.droppingThrough = false
    this._dropCooldown   = 0
    this._dropFrames     = 0

    // Store display scale for squash/stretch reference
    this._baseScaleX = scale
    this._baseScaleY = scale
  }

  // ─────────────────────────────────────────
  //  UPDATE  (called every frame by HubScene)
  // ─────────────────────────────────────────
  update(keys, delta) {
    const body     = this.sprite.body
    const onGround = body.blocked.down

    // ── Coyote time ───────────────────────────
    if (onGround) {
      this.coyoteTimer = PLAYER.COYOTE_TIME
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - delta)
    }

    const canJump = this.coyoteTimer > 0

    // ── Jump buffer ───────────────────────────
    if (keys.jump && !this.jumpHeld) {
      this.jumpBuffer = PLAYER.JUMP_BUFFER
    }
    if (this.jumpBuffer > 0) {
      this.jumpBuffer = Math.max(0, this.jumpBuffer - delta)
    }

    // ── Execute jump ──────────────────────────
    if (this.jumpBuffer > 0 && canJump) {
      body.setVelocityY(PLAYER.JUMP_VELOCITY)
      this.jumpBuffer  = 0
      this.coyoteTimer = 0
      this._doJumpStretch()
    }

    // ── Variable jump height ──────────────────
    if (!keys.jump && body.velocity.y < 0) {
      body.setAccelerationY(PLAYER.VARIABLE_JUMP_GRAVITY - PLAYER.GRAVITY)
    } else {
      body.setAccelerationY(0)
    }
    this.jumpHeld = keys.jump

    // ── Horizontal movement ───────────────────
    const accel = onGround ? PLAYER.ACCELERATION : PLAYER.AIR_ACCELERATION
    const decel = onGround ? PLAYER.DECELERATION : PLAYER.AIR_DECELERATION

    if (keys.left) {
      body.setAccelerationX(-accel)
      if (this.facingRight) {
        this.facingRight = false
        this.image.setFlipX(true)
      }
    } else if (keys.right) {
      body.setAccelerationX(accel)
      if (!this.facingRight) {
        this.facingRight = true
        this.image.setFlipX(false)
      }
    } else {
      if (Math.abs(body.velocity.x) < 6) {
        body.setVelocityX(0)
        body.setAccelerationX(0)
      } else {
        body.setAccelerationX(body.velocity.x > 0 ? -decel : decel)
      }
    }

    const vx = Phaser.Math.Clamp(body.velocity.x, -PLAYER.WALK_SPEED, PLAYER.WALK_SPEED)
    if (vx !== body.velocity.x) body.setVelocityX(vx)

    // ── Drop-through ──────────────────────────
    this._dropCooldown = Math.max(0, this._dropCooldown - delta)
    if (keys.down && onGround && this._dropCooldown === 0) {
      this.droppingThrough = true
      this._dropCooldown   = 500
      this._dropFrames     = 280
    }
    if (this._dropFrames > 0) {
      this._dropFrames -= delta
      if (this._dropFrames <= 0) {
        this._dropFrames     = 0
        this.droppingThrough = false
      }
    }
    if (!keys.down && this._dropFrames <= 0) {
      this.droppingThrough = false
    }

    // ── Horizontal bounds ─────────────────────
    const halfW = PLAYER.WIDTH / 2
    const maxX  = this.scene.scale.width - halfW
    if (this.sprite.x < halfW) {
      this.sprite.x = halfW
      body.setVelocityX(0)
    }
    if (this.sprite.x > maxX) {
      this.sprite.x = maxX
      body.setVelocityX(0)
    }

    // ── Sync visual image to physics body ─────
    // Image origin is centre; body origin is also centre
    this.image.setPosition(this.sprite.x, this.sprite.y)

    // Label sits above the sprite
    const displayH = this.image.displayHeight
    this.label.setPosition(this.sprite.x, this.sprite.y - displayH / 2 - 6)
  }

  // ─────────────────────────────────────────
  //  SQUASH / STRETCH
  // ─────────────────────────────────────────
  _doJumpStretch() {
    this.scene.tweens.killTweensOf(this.image)
    this.scene.tweens.add({
      targets:  this.image,
      scaleX:   this._baseScaleX * 0.75,
      scaleY:   this._baseScaleY * 1.3,
      duration: 80,
      ease:     'Quad.easeOut',
      yoyo:     true,
      onComplete: () => {
        this.image.setScale(this._baseScaleX, this._baseScaleY)
      },
    })
  }

  doLandSquash() {
    this.scene.tweens.killTweensOf(this.image)
    this.scene.tweens.add({
      targets:  this.image,
      scaleX:   this._baseScaleX * 1.35,
      scaleY:   this._baseScaleY * 0.65,
      duration: 60,
      ease:     'Quad.easeOut',
      yoyo:     true,
      onComplete: () => {
        this.image.setScale(this._baseScaleX, this._baseScaleY)
      },
    })
  }

  destroy() {
    this.sprite.destroy()
    this.image.destroy()
    this.label.destroy()
  }

  get x() { return this.sprite.x }
  get y() { return this.sprite.y }
}
