import { SCENES, ASSETS } from '../constants'
import { getSessionCharacter } from '../../session'

/**
 * CampaignScene — bug fix pass
 * ─────────────────────────────
 * Left-strip scene for campaign pages.
 *
 * UFO mechanic fixes:
 *   - UFO drawn much larger and clearly visible
 *   - No conflicting tweens — Y set directly each frame
 *   - Scroll sync clearly working (UFO moves when you scroll)
 *   - Tractor beam visible below UFO always when not at top
 *
 * Scroll sync:
 *   W/Up → targetRatio decreases → UFO moves up → bridge emits → React scrolls
 *   S/Down → targetRatio increases → UFO moves down → bridge emits → React scrolls
 *   React scroll → bridge emits 'scrolled' → targetRatio updates → UFO follows
 */
export default class CampaignScene extends Phaser.Scene {
  constructor() {
    super({ key: SCENES.CAMPAIGN })
  }

  init(data) {
    this.campaignConfig = data.campaignConfig
    this.character      = getSessionCharacter()
    this.scrollRatio    = 0
    this.targetRatio    = 0
    this._t             = 0
  }

  preload() {
    if (!this.textures.exists(ASSETS.PLAYER_JOE)) {
      this.load.image(ASSETS.PLAYER_JOE,    '/assets/sprites/joe.png')
    }
    if (!this.textures.exists(ASSETS.PLAYER_GEORGE)) {
      this.load.image(ASSETS.PLAYER_GEORGE, '/assets/sprites/george.png')
    }
  }

  create() {
    const W = this.scale.width
    const H = this.scale.height
    const theme = this.campaignConfig?.theme ?? {
      stripBgColour: '#000008',
      accentColour:  0xf5c518,
      starCount:     100,
    }

    this._W = W
    this._H = H

    this._buildBackground(W, H, theme)
    this._buildUFO(W, H, theme)
    this._buildIdleCharacter(W, H)
    this._buildScrollIndicator(W, H, theme)

    // Keys
    this.upKeys   = [
      this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
      this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
    ]
    this.downKeys = [
      this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
      this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
    ]
    this.escKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC)

    // Bridge: React → Phaser
    this._bridgeUnsub = null
    if (window.campaignBridge) {
      this._bridgeUnsub = window.campaignBridge.on('scrolled', ({ ratio }) => {
        this.targetRatio = Math.max(0, Math.min(1, ratio))
      })
    }
  }

  // ─────────────────────────────────────────
  //  BACKGROUND
  // ─────────────────────────────────────────
  _buildBackground(W, H, theme) {
    const col = parseInt(theme.stripBgColour.replace('#',''), 16)
    this.add.rectangle(W/2, H/2, W, H, col).setDepth(0)

    if (theme.starCount > 0) {
      const g = this.add.graphics().setDepth(1)
      for (let i = 0; i < theme.starCount; i++) {
        const sx = (i * 193.7 + 17) % W
        const sy = (i * 117.3 + 40) % H
        const sr = i % 7 === 0 ? 2 : i % 3 === 0 ? 1 : 0.5
        const sa = 0.2 + (i % 7) * 0.1
        g.fillStyle(0xffffff, sa)
        g.fillCircle(sx, sy, sr)
      }
    }

    // Right divider
    const div = this.add.graphics().setDepth(2)
    div.lineStyle(2, theme.accentColour, 0.3)
    div.lineBetween(W - 1, 0, W - 1, H)
  }

  // ─────────────────────────────────────────
  //  UFO — clearly visible placeholder
  // ─────────────────────────────────────────
  _buildUFO(W, H, theme) {
    const cx = W / 2

    // Travel range
    this.mechMinY = H * 0.08
    this.mechMaxY = H * 0.68

    // Tractor beam (drawn behind UFO)
    this.beamGraphics = this.add.graphics().setDepth(5)

    // UFO container — positioned every frame, no Y tweens
    this.ufoG = this.add.graphics().setDepth(8)
    this._ufoX = cx
    this._ufoY = this.mechMinY
    this._theme = theme

    // Character sprite inside dome
    const charKey = this.character === 'joe' ? ASSETS.PLAYER_JOE : ASSETS.PLAYER_GEORGE
    this.domeChar = this.add.image(cx, this.mechMinY - 12, charKey)
    this.domeChar.setScale(22 / this.domeChar.height).setDepth(9)

    // Rim light dots — drawn manually each frame for pulse
    this._rimLights = []
    for (let i = 0; i < 6; i++) {
      const dot = this.add.circle(0, 0, 5, 0xffffff, 1).setDepth(9)
      this._rimLights.push(dot)
    }

    this._drawUFO()
  }

  _drawUFO() {
    const g   = this.ufoG
    const cx  = this._ufoX
    const cy  = this._ufoY
    const col = this._theme.accentColour

    g.clear()

    // ── Shadow ────────────────────────────────
    g.fillStyle(0x000000, 0.25)
    g.fillEllipse(cx, cy + 28, 80, 16)

    // ── Main disc body ─────────────────────────
    g.fillStyle(0x999aaa, 1)
    g.fillEllipse(cx, cy + 8, 110, 28)
    g.fillStyle(0xccccdd, 1)
    g.fillEllipse(cx, cy + 4, 104, 20)
    g.fillStyle(0x777788, 1)
    g.fillEllipse(cx, cy + 14, 72, 12)

    // ── Dome ──────────────────────────────────
    g.fillStyle(col, 0.9)
    g.fillEllipse(cx, cy - 10, 60, 38)
    // Glass highlight
    g.fillStyle(0xaaddff, 0.45)
    g.fillEllipse(cx - 10, cy - 18, 22, 16)

    // Dome outline
    g.lineStyle(1.5, 0xffffff, 0.3)
    g.strokeEllipse(cx, cy - 10, 60, 38)

    // Update rim light positions
    const rimCols = [0xff3333, col, 0x33ff66, 0x3399ff, 0xff9900, 0xffff00]
    for (let i = 0; i < 6; i++) {
      const a  = (i / 6) * Math.PI * 2
      const lx = cx + Math.cos(a) * 38
      const ly = cy + Math.sin(a) * 6 + 8
      this._rimLights[i].setPosition(lx, ly)
      this._rimLights[i].fillColor = rimCols[i]
    }

    // Update dome character position
    if (this.domeChar) {
      this.domeChar.setPosition(cx, cy - 12)
    }
  }

  // ─────────────────────────────────────────
  //  TRACTOR BEAM
  // ─────────────────────────────────────────
  _drawBeam(cy) {
    this.beamGraphics.clear()
    if (this.scrollRatio < 0.02) return

    const cx    = this._ufoX
    const fromY = cy + 22
    const toY   = this._H + 20
    const alpha = Math.min(1, this.scrollRatio * 3) * 0.3
    const pulse = 0.75 + 0.25 * Math.sin(this._t / 400)

    this.beamGraphics.fillStyle(0x44ff88, alpha * pulse)
    this.beamGraphics.fillTriangle(
      cx - 18, fromY, cx + 18, fromY,
      cx + 55, toY
    )
    this.beamGraphics.fillTriangle(
      cx - 18, fromY, cx + 18, fromY,
      cx - 55, toY
    )
  }

  // ─────────────────────────────────────────
  //  SCROLL POSITION INDICATOR
  //  A thin track on the left edge showing where you are
  // ─────────────────────────────────────────
  _buildScrollIndicator(W, H, theme) {
    // Track
    const track = this.add.graphics().setDepth(10)
    track.fillStyle(0xffffff, 0.1)
    track.fillRoundedRect(6, H * 0.08, 6, H * 0.84, 3)

    // Thumb — updated each frame
    this.scrollThumb = this.add.graphics().setDepth(11)
    this._trackTop    = H * 0.08
    this._trackHeight = H * 0.84
    this._thumbH      = 40
    this._accentCol   = theme.accentColour
  }

  _drawScrollIndicator() {
    this.scrollThumb.clear()
    const thumbY = this._trackTop + (this._trackHeight - this._thumbH) * this.scrollRatio
    this.scrollThumb.fillStyle(this._accentCol, 0.8)
    this.scrollThumb.fillRoundedRect(6, thumbY, 6, this._thumbH, 3)
  }

  // ─────────────────────────────────────────
  //  IDLE CHARACTER (bottom corner)
  // ─────────────────────────────────────────
  _buildIdleCharacter(W, H) {
    const otherKey = this.character === 'joe' ? ASSETS.PLAYER_GEORGE : ASSETS.PLAYER_JOE
    this.idleChar = this.add.image(W * 0.65, H - 10, otherKey)
    this.idleChar.setScale(50 / this.idleChar.height).setOrigin(0.5, 1).setDepth(7)
    // Idle bob via manual sine in update
  }

  // ─────────────────────────────────────────
  //  UPDATE
  // ─────────────────────────────────────────
  update(time, delta) {
    this._t += delta
    const dt = delta / 1000
    const SPEED = 0.5

    // Keyboard scroll
    const up   = this.upKeys.some(k => k.isDown)
    const down = this.downKeys.some(k => k.isDown)
    if (up)   this.targetRatio = Math.max(0, this.targetRatio - SPEED * dt)
    if (down) this.targetRatio = Math.min(1, this.targetRatio + SPEED * dt)

    // Escape
    if (Phaser.Input.Keyboard.JustDown(this.escKey)) {
      if (window.campaignBridge) window.campaignBridge.emit('exit')
      return
    }

    // Lerp scroll ratio
    const prev = this.scrollRatio
    this.scrollRatio = Phaser.Math.Linear(
      this.scrollRatio, this.targetRatio, Math.min(1, 10 * dt)
    )

    // Emit to React if changed meaningfully
    if (Math.abs(this.scrollRatio - prev) > 0.0008 && window.campaignBridge) {
      window.campaignBridge.emit('scroll', { ratio: this.scrollRatio })
    }

    // UFO Y position from scroll ratio + sine bob
    const bob = Math.sin(this._t / 1100) * 5
    this._ufoY = this.mechMinY + (this.mechMaxY - this.mechMinY) * this.scrollRatio + bob

    // Redraw UFO at new position
    this._drawUFO()
    this._drawBeam(this._ufoY)
    this._drawScrollIndicator()

    // Rim light pulse
    const pulse = 0.5 + 0.5 * Math.sin(this._t / 200)
    this._rimLights.forEach((dot, i) => {
      dot.setAlpha(0.4 + pulse * 0.6)
    })

    // Idle character bob
    if (this.idleChar) {
      const bobIdle = Math.sin(this._t / 1200) * 4
      this.idleChar.setY(this._H - 10 + bobIdle)
    }
  }

  shutdown() {
    if (this._bridgeUnsub) {
      this._bridgeUnsub()
      this._bridgeUnsub = null
    }
  }
}
