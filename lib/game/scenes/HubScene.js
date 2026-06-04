import { SCENES, ASSETS, GAME_WIDTH, GAME_HEIGHT, HUB, PLAYER, CAMPAIGNS } from '../constants'
import Player from '../entities/Player'
import InputManager from '../utils/InputManager'
import TransitionManager from '../utils/TransitionManager'
import { getSessionCharacter } from '../../session'

/**
 * HubScene — bug fix pass
 * ────────────────────────
 * Fixes:
 *   1. Background: clean procedural placeholder, no artwork doubling
 *   2. Campaign interaction: distance-based, single closest tile only
 *   3. No blend modes or tinting on player
 *
 * Background uses only Phaser graphics — no images.
 * SWAP comment marks where a real background image goes later.
 */
export default class HubScene extends Phaser.Scene {
  constructor() {
    super({ key: SCENES.HUB })
  }

  // ─────────────────────────────────────────
  //  PRELOAD
  // ─────────────────────────────────────────
  preload() {
    // Character sprites
    this.load.image(ASSETS.PLAYER_JOE,    '/assets/sprites/joe.png')
    this.load.image(ASSETS.PLAYER_GEORGE, '/assets/sprites/george.png')

    // Campaign tile thumbnails
    CAMPAIGNS.forEach(c => {
      this.load.image(c.assetKey, c.file)
    })

    // Generate placeholder ground/platform tiles
    this._buildTileTextures()
  }

  // ─────────────────────────────────────────
  //  CREATE
  // ─────────────────────────────────────────
  create() {
    const { width, height } = this.scale

    this.physics.world.gravity.y = PLAYER.GRAVITY
    this.physics.world.setBounds(0, 0, width, height + 100)

    // Build world bottom-up
    this._buildBackground(width, height)

    this.groundGroup   = this.physics.add.staticGroup()
    this.platformGroup = this.physics.add.staticGroup()

    this._buildGround(width, HUB.GROUND_Y, height)
    HUB.PLATFORMS.forEach(cfg => this._buildPlatform(cfg.x, cfg.y, HUB.PLATFORM_WIDTH))

    this.campaignTiles = []
    HUB.PLATFORMS.forEach(pd => {
      const campaign = CAMPAIGNS.find(c => c.id === pd.id)
      this._addCampaignTile(pd, campaign)
    })

    const character = getSessionCharacter()
    this.player = new Player(this, GAME_WIDTH / 2, HUB.GROUND_Y - 80, character)

    this.physics.add.collider(this.player.sprite, this.groundGroup, () => this._onLand())
    this.physics.add.collider(
      this.player.sprite,
      this.platformGroup,
      () => this._onLand(),
      this._platformFilter,
      this
    )

    this.controls   = new InputManager(this)
    this.transition = new TransitionManager(this)

    this.cameras.main.setZoom(0.72)
    this.cameras.main.centerOn(GAME_WIDTH / 2, GAME_HEIGHT / 2)

    this._buildUI(character)

    this.transition.setBlack()
    this.transition.fadeIn({ duration: 800 })

    this.nearTile          = null
    this.interactionLocked = false
    this._wasAirborne      = false
    this._landSquashActive = false
  }

  // ─────────────────────────────────────────
  //  TILE TEXTURES (placeholder)
  // ─────────────────────────────────────────
  _buildTileTextures() {
    if (!this.textures.exists(ASSETS.GROUND)) {
      const g = this.make.graphics({ add: false })
      g.fillStyle(0x3a7d44); g.fillRect(0, 0, 32, 32)
      g.fillStyle(0x4a9955); g.fillRect(0, 0, 32, 8)
      g.fillStyle(0x6abf6a); g.fillRect(2, 1, 28, 3)
      g.lineStyle(1, 0x2d6235); g.strokeRect(0, 0, 32, 32)
      g.generateTexture(ASSETS.GROUND, 32, 32); g.destroy()
    }
    if (!this.textures.exists(ASSETS.PLATFORM)) {
      const p = this.make.graphics({ add: false })
      p.fillStyle(0x5a3e1e); p.fillRect(0, 4, 32, 28)
      p.fillStyle(0x4a9955); p.fillRect(0, 0, 32, 8)
      p.fillStyle(0x6abf6a); p.fillRect(2, 1, 28, 3)
      p.lineStyle(1, 0x3a2a10); p.strokeRect(0, 0, 32, 32)
      p.generateTexture(ASSETS.PLATFORM, 32, 32); p.destroy()
    }
  }

  // ─────────────────────────────────────────
  //  BACKGROUND — clean placeholder
  //  SWAP → replace this method with:
  //    this.add.image(w/2, h/2, ASSETS.HUB_BG).setScale(...).setDepth(0)
  //  once a dedicated hub background image is provided.
  // ─────────────────────────────────────────
  _buildBackground(width, height) {
    // Sky gradient — light blue
    const sky = this.add.graphics().setDepth(0)
    sky.fillGradientStyle(0x87ceeb, 0x87ceeb, 0xb0e0f8, 0xb0e0f8, 1)
    sky.fillRect(0, 0, width, height)

    // Distant hills
    const hills = this.add.graphics().setDepth(1)
    hills.fillStyle(0x5aad4e, 0.7)
    hills.fillEllipse(width * 0.15, height * 0.72, width * 0.4,  height * 0.28)
    hills.fillEllipse(width * 0.50, height * 0.70, width * 0.45, height * 0.30)
    hills.fillEllipse(width * 0.84, height * 0.73, width * 0.38, height * 0.26)

    // Clouds — four simple white ellipses, static for now
    // SWAP → provide title-cloud-1.png etc for animated clouds
    const clouds = this.add.graphics().setDepth(2)
    clouds.fillStyle(0xffffff, 0.88)
    const cloudDefs = [
      { x: width * 0.13, y: height * 0.12, w: 120, h: 44 },
      { x: width * 0.38, y: height * 0.08, w: 160, h: 52 },
      { x: width * 0.62, y: height * 0.13, w: 100, h: 38 },
      { x: width * 0.85, y: height * 0.10, w: 140, h: 46 },
    ]
    cloudDefs.forEach(c => {
      clouds.fillEllipse(c.x, c.y, c.w, c.h)
      clouds.fillEllipse(c.x - c.w * 0.28, c.y + c.h * 0.12, c.w * 0.6, c.h * 0.75)
      clouds.fillEllipse(c.x + c.w * 0.28, c.y + c.h * 0.12, c.w * 0.65, c.h * 0.75)
    })
  }

  // ─────────────────────────────────────────
  //  GROUND
  // ─────────────────────────────────────────
  _buildGround(width, groundY, height) {
    const ts    = 32
    const count = Math.ceil(width / ts) + 1
    const fill  = this.add.graphics().setDepth(2)
    fill.fillStyle(0x5a3a1a)
    fill.fillRect(0, groundY + ts, width, height - groundY)
    for (let i = 0; i < count; i++) {
      this.groundGroup.create(i * ts + ts / 2, groundY + ts / 2, ASSETS.GROUND)
        .setDepth(3).refreshBody()
    }
  }

  // ─────────────────────────────────────────
  //  PLATFORMS
  // ─────────────────────────────────────────
  _buildPlatform(cx, y, plWidth) {
    const ts     = 32
    const count  = Math.ceil(plWidth / ts)
    const startX = cx - (count * ts) / 2
    for (let i = 0; i < count; i++) {
      this.platformGroup.create(startX + i * ts + ts / 2, y + ts / 2, ASSETS.PLATFORM)
        .setDepth(4).refreshBody()
    }
  }

  // One-way platform — pass through from below, land on top
  _platformFilter(playerSprite, platformTile) {
    if (playerSprite.body.velocity.y < 0) return false
    if (this.player && this.player.droppingThrough) return false
    const platformTop  = platformTile.y - platformTile.height / 2
    const playerBottom = playerSprite.y + playerSprite.height / 2
    if (playerBottom < platformTop - 12) return false
    return true
  }

  // ─────────────────────────────────────────
  //  CAMPAIGN TILES
  // ─────────────────────────────────────────
  _addCampaignTile(pd, campaign) {
    const tileX = pd.x

    // Platform surface = pd.y (tile top-left corner Y) + 32 (one tile height)
    // Tile image sits ABOVE the platform surface
    const TILE_W = 160
    const TILE_H = 130
    const tileY  = pd.y - 20  // centre of tile image, above platform top

    // Glow ring behind image
    const glowRing = this.add.graphics().setDepth(5)

    // Campaign image — no blend mode, no tint
    const tileImg = this.add.image(tileX, tileY, campaign.assetKey).setDepth(6)
    const imgScale = Math.min(TILE_W / tileImg.width, TILE_H / tileImg.height)
    tileImg.setScale(imgScale)

    // Rounded mask
    const maskG = this.make.graphics({ add: false })
    maskG.fillStyle(0xffffff)
    maskG.fillRoundedRect(tileX - TILE_W / 2, tileY - TILE_H / 2, TILE_W, TILE_H, 8)
    tileImg.setMask(maskG.createGeometryMask())

    // Border
    const border = this.add.graphics().setDepth(6)
    border.lineStyle(2, campaign.colour, 0.4)
    border.strokeRoundedRect(tileX - TILE_W / 2, tileY - TILE_H / 2, TILE_W, TILE_H, 8)

    // Label
    const label = this.add.text(tileX, tileY + TILE_H / 2 + 10, campaign.label, {
      fontSize: '8px', fontFamily: '"Press Start 2P", monospace',
      color: '#ffffff', stroke: '#000000', strokeThickness: 3,
    }).setOrigin(0.5, 0).setDepth(7)

    // Interaction prompt — hidden by default
    const prompt = this.add.text(tileX, tileY - TILE_H / 2 - 16, '▲  ENTER', {
      fontSize: '9px', fontFamily: '"Press Start 2P", monospace',
      color: '#ffffff', stroke: '#000000', strokeThickness: 4,
      backgroundColor: '#00000099', padding: { x: 10, y: 5 },
    }).setOrigin(0.5).setDepth(8).setAlpha(0)

    // Idle float — gentle bob, phase-offset per tile
    this.tweens.add({
      targets:  [tileImg, border, glowRing, label, prompt],
      y:        `+=5`,
      duration: 1800 + pd.id * 150,
      yoyo:     true,
      repeat:   -1,
      ease:     'Sine.easeInOut',
      delay:    pd.id * 180,
    })

    this.campaignTiles.push({
      id:       pd.id,
      label:    pd.label,
      campaign,
      x:        tileX,
      y:        tileY,
      tileImg,
      border,
      glowRing,
      prompt,
      isActive: false,
      tileW:    TILE_W,
      tileH:    TILE_H,
      baseScale: imgScale,
    })
  }

  _drawGlowRing(g, x, y, colour, alpha) {
    g.clear()
    if (alpha <= 0) return
    g.fillStyle(colour, alpha * 0.08)
    g.fillCircle(x, y, 95)
    g.lineStyle(2, colour, alpha * 0.7)
    g.strokeCircle(x, y, 88)
  }

  // ─────────────────────────────────────────
  //  HUD
  // ─────────────────────────────────────────
  _buildUI(character) {
    const colour = character === 'joe' ? '#aaccff' : '#ffcc88'
    this.add.text(16, 14, `Playing as: ${character.toUpperCase()}`, {
      fontSize: '12px', fontFamily: '"Press Start 2P", monospace',
      color: colour, stroke: '#000000', strokeThickness: 3,
    }).setDepth(50).setScrollFactor(0)

    this.add.text(16, 34, 'A/D Move   W/Space Jump   S Drop', {
      fontSize: '8px', fontFamily: 'monospace',
      color: '#445566', stroke: '#000000', strokeThickness: 2,
    }).setDepth(50).setScrollFactor(0)

    this.add.text(GAME_WIDTH / 2, 14, 'SELECT A CAMPAIGN', {
      fontSize: '10px', fontFamily: '"Press Start 2P", monospace',
      color: '#334455', stroke: '#000000', strokeThickness: 3,
    }).setOrigin(0.5, 0).setDepth(50).setScrollFactor(0)
  }

  // ─────────────────────────────────────────
  //  LANDING SQUASH
  // ─────────────────────────────────────────
  _onLand() {
    if (!this._wasAirborne || this._landSquashActive) return
    this._landSquashActive = true
    this.player.doLandSquash()
    this.time.delayedCall(200, () => { this._landSquashActive = false })
  }

  // ─────────────────────────────────────────
  //  UPDATE
  // ─────────────────────────────────────────
  update(time, delta) {
    if (this.interactionLocked) return

    const keys     = this.controls.getState()
    const onGround = this.player.sprite.body.blocked.down
    this._wasAirborne = !onGround

    this.player.update(keys, delta)

    // ── Campaign proximity: find the single closest tile ──────
    // Previous bug: multiple tiles could be "near" simultaneously,
    // causing wrong tile to activate. Now we pick ONLY the closest one.
    const INTERACT_RADIUS = 80  // max distance to consider

    let closestTile = null
    let closestDist = Infinity

    this.campaignTiles.forEach(tile => {
      const dx   = this.player.x - tile.x
      const dy   = this.player.y - tile.y
      const dist = Math.sqrt(dx * dx + dy * dy)
      if (dist < INTERACT_RADIUS && dist < closestDist) {
        closestDist = dist
        closestTile = tile
      }
    })

    // Update active states — only closest is active, all others deactivate
    this.campaignTiles.forEach(tile => {
      const shouldBeActive = tile === closestTile
      if (shouldBeActive !== tile.isActive) {
        tile.isActive = shouldBeActive
        this._setTileActive(tile, shouldBeActive)
      }
    })

    this.nearTile = closestTile

    if (keys.enter && this.nearTile) {
      this._selectCampaign(this.nearTile)
    }
  }

  // ─────────────────────────────────────────
  //  TILE HOVER ANIMATIONS
  // ─────────────────────────────────────────
  _setTileActive(tile, active) {
    const dur = active ? 200 : 150
    if (active) {
      this._drawGlowRing(tile.glowRing, tile.x, tile.y, tile.campaign.colour, 1)
      this.tweens.add({ targets: tile.tileImg, scaleX: tile.baseScale * 1.06, scaleY: tile.baseScale * 1.06, duration: dur, ease: 'Back.easeOut' })
      this.tweens.add({ targets: tile.border,  alpha: 1, duration: dur })
      this.tweens.add({ targets: tile.prompt,  alpha: 1, y: tile.y - tile.tileH / 2 - 20, duration: dur, ease: 'Back.easeOut' })
    } else {
      this._drawGlowRing(tile.glowRing, tile.x, tile.y, tile.campaign.colour, 0)
      this.tweens.add({ targets: tile.tileImg, scaleX: tile.baseScale, scaleY: tile.baseScale, duration: dur })
      this.tweens.add({ targets: tile.border,  alpha: 0.4, duration: dur })
      this.tweens.add({ targets: tile.prompt,  alpha: 0, y: tile.y - tile.tileH / 2 - 16, duration: dur })
    }
  }

  // ─────────────────────────────────────────
  //  CAMPAIGN SELECTION
  // ─────────────────────────────────────────
  _selectCampaign(tile) {
    this.interactionLocked = true
    console.log(`[Campaign selected] id=${tile.id} label="${tile.label}"`)

    this.tweens.add({
      targets: tile.tileImg, alpha: 0.3,
      duration: 70, yoyo: true, repeat: 2,
      onComplete: () => {
        this.transition.fadeOut({
          duration: 400,
          onBlack:  () => this.scene.start(SCENES.LOADING, { campaignId: tile.id }),
        })
      },
    })
  }
}
