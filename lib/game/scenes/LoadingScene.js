import { SCENES, CAMPAIGNS, GAME_WIDTH, GAME_HEIGHT, ASSETS } from '../constants'
import { getSessionCharacter } from '../../session'
import { getCampaignById } from '../../campaigns/registry'

/**
 * LoadingScene — Phase 3 polish
 * ──────────────────────────────
 * Used for ALL major transitions that need a loading bar:
 *
 *   Title → Hub:
 *     data = { destination: 'hub' }
 *     Shows a simple bar, then starts HubScene.
 *
 *   Hub → Campaign (real boards):
 *     data = { campaignId: N }
 *     Shows bar + campaign name, then opens CampaignOverlay.
 *
 *   Hub → Campaign (no boards yet):
 *     data = { campaignId: N }
 *     Shows bar + campaign name, then shows placeholder card.
 */
export default class LoadingScene extends Phaser.Scene {
  constructor() {
    super({ key: SCENES.LOADING })
  }

  // ─────────────────────────────────────────
  //  INIT
  // ─────────────────────────────────────────
  init(data) {
    this.destination    = data.destination ?? 'campaign'  // 'hub' | 'campaign'
    this.campaignId     = data.campaignId ?? null
    this.campaign       = this.campaignId !== null
      ? (CAMPAIGNS.find(c => c.id === this.campaignId) ?? CAMPAIGNS[0])
      : null
    this.campaignConfig = this.campaignId !== null
      ? getCampaignById(this.campaignId)
      : null
    this.character      = getSessionCharacter()
    this.hasBoards      = !!(this.campaignConfig?.boards?.length > 0)
  }

  preload() {
    if (!this.textures.exists(ASSETS.PLAYER_JOE)) {
      this.load.image(ASSETS.PLAYER_JOE,    '/assets/sprites/joe.png')
    }
    if (!this.textures.exists(ASSETS.PLAYER_GEORGE)) {
      this.load.image(ASSETS.PLAYER_GEORGE, '/assets/sprites/george.png')
    }
  }

  // ─────────────────────────────────────────
  //  CREATE
  // ─────────────────────────────────────────
  create() {
    const W  = GAME_WIDTH
    const H  = GAME_HEIGHT
    const cx = W / 2
    const cy = H / 2

    this.add.rectangle(cx, cy, W, H, 0x000000).setDepth(0)

    // Overlay: starts fully black, fades in briefly to reveal bar
    this.overlay = this.add.rectangle(cx, cy, W, H, 0x000000)
      .setDepth(50).setAlpha(1)

    this._buildLoadingUI(cx, cy)

    this.tweens.add({
      targets:  this.overlay,
      alpha:    0,
      duration: 300,
      ease:     'Quad.easeOut',
      onComplete: () => this._startLoading(),
    })

    this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER)
    this.escKey   = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC)
    this.ready    = false
    this.input.once('pointerdown', () => this._continue())
  }

  // ─────────────────────────────────────────
  //  BUILD UI
  // ─────────────────────────────────────────
  _buildLoadingUI(cx, cy) {
    // Accent colour — gold for hub transition, campaign colour for campaign
    const accent = this.campaign
      ? this.campaign.colour
      : 0xf5c518

    // Label — campaign name or "JOE & GEORGE"
    const labelText = this.campaign
      ? this.campaign.label.toUpperCase()
      : 'JOE & GEORGE'

    this.nameText = this.add.text(cx, cy - 80, labelText, {
      fontSize:        this.campaign ? '28px' : '22px',
      fontFamily:      '"Press Start 2P", monospace',
      color:           this._hexToRgbString(accent),
      stroke:          '#000000',
      strokeThickness: 5,
    }).setOrigin(0.5).setDepth(10).setAlpha(0)

    // Loading bar
    const barW = 440
    const barH = 16
    const barX = cx - barW / 2
    const barY = cy - 10

    this.barBg = this.add.graphics().setDepth(10).setAlpha(0)
    this.barBg.fillStyle(0x111122)
    this.barBg.fillRoundedRect(barX - 2, barY - 2, barW + 4, barH + 4, 4)
    this.barBg.lineStyle(1, 0x334466)
    this.barBg.strokeRoundedRect(barX - 2, barY - 2, barW + 4, barH + 4, 4)

    this.barFill    = this.add.graphics().setDepth(11).setAlpha(0)
    this.barX       = barX
    this.barY       = barY
    this.barW       = barW
    this.barH       = barH
    this.barColour  = accent
    this._barProgress = 0

    // Character heads
    const headY = cy + 44
    this.headJoe    = this._makeHead(cx - 44, headY, ASSETS.PLAYER_JOE)
    this.headGeorge = this._makeHead(cx + 44, headY, ASSETS.PLAYER_GEORGE)

    // Placeholder card (only built for no-boards campaigns)
    this.campaignCard = (this.campaign && !this.hasBoards)
      ? this._buildPlaceholderCard(cx, cy)
      : []
    this.campaignCard.forEach(o => o.setAlpha(0))

    this.continuePrompt = this.add.text(cx, cy + 170, 'PRESS ENTER TO CONTINUE', {
      fontSize:        '12px',
      fontFamily:      '"Press Start 2P", monospace',
      color:           '#ffffff',
      stroke:          '#000000',
      strokeThickness: 3,
    }).setOrigin(0.5).setDepth(10).setAlpha(0)
  }

  _makeHead(x, y, assetKey) {
    const container = this.add.container(x, y).setDepth(12).setAlpha(0)
    const img       = this.add.image(0, 0, assetKey)
    img.setScale(48 / img.height)
    container.add([img])
    return container
  }

  _buildPlaceholderCard(cx, cy) {
    const cardW = 560
    const cardH = 200
    const cardY = cy + 80
    const accent = this.campaign.colour

    const bg = this.add.graphics().setDepth(10)
    bg.fillStyle(0x0d0d2a)
    bg.fillRoundedRect(cx - cardW / 2, cardY - cardH / 2, cardW, cardH, 12)
    bg.lineStyle(2, accent, 0.6)
    bg.strokeRoundedRect(cx - cardW / 2, cardY - cardH / 2, cardW, cardH, 12)

    const tag = this.add.text(cx, cardY - 50, '— CAMPAIGN COMING SOON —', {
      fontSize: '10px', fontFamily: '"Press Start 2P", monospace',
      color: '#555577', stroke: '#000000', strokeThickness: 2,
    }).setOrigin(0.5).setDepth(11)

    const title = this.add.text(cx, cardY - 10, this.campaign.label, {
      fontSize: '22px', fontFamily: '"Press Start 2P", monospace',
      color: this._hexToRgbString(accent), stroke: '#000000', strokeThickness: 4,
    }).setOrigin(0.5).setDepth(11)

    const sub = this.add.text(cx, cardY + 44, 'Full case study coming next', {
      fontSize: '11px', fontFamily: 'monospace', color: '#666688',
    }).setOrigin(0.5).setDepth(11)

    return [bg, tag, title, sub]
  }

  // ─────────────────────────────────────────
  //  LOADING SEQUENCE
  // ─────────────────────────────────────────
  _startLoading() {
    // Bar duration: 1600ms for hub transition, 2000ms for campaign
    const DURATION = this.destination === 'hub' ? 1600 : 2000

    const targets = [this.nameText, this.barBg, this.barFill, this.headJoe, this.headGeorge]
    targets.forEach((t, i) => {
      this.tweens.add({ targets: t, alpha: 1, duration: 200, delay: i * 50 })
    })

    this._startWiggle(this.headJoe,    -1)
    this._startWiggle(this.headGeorge,  1)

    this._barProgress = 0
    this.tweens.add({
      targets:      this,
      _barProgress: 1,
      duration:     DURATION,
      ease:         'Sine.easeInOut',
      onUpdate:     () => this._drawBar(),
      onComplete:   () => this._onLoadComplete(),
    })
  }

  _startWiggle(head, dir) {
    this.tweens.add({
      targets: head, y: `+=${dir > 0 ? -7 : 7}`,
      duration: 260, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
    })
    this.tweens.add({
      targets: head, angle: dir * 10,
      duration: 300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: 50,
    })
  }

  _drawBar() {
    const { barX, barY, barW, barH, barColour, _barProgress } = this
    this.barFill.clear()
    if (_barProgress <= 0) return
    const fillW = Math.max(0, (barW - 4) * _barProgress)
    this.barFill.fillStyle(barColour, 0.25)
    this.barFill.fillRoundedRect(barX, barY, fillW + 4, barH, 3)
    this.barFill.fillStyle(barColour, 1)
    this.barFill.fillRoundedRect(barX + 2, barY + 2, Math.max(0, fillW - 2), barH - 4, 2)
    this.barFill.fillStyle(0xffffff, 0.15)
    this.barFill.fillRoundedRect(barX + 2, barY + 2, Math.max(0, fillW - 2), 4, 2)
  }

  // ─────────────────────────────────────────
  //  COMPLETE
  // ─────────────────────────────────────────
  _onLoadComplete() {
    this.tweens.killTweensOf(this.headJoe)
    this.tweens.killTweensOf(this.headGeorge)
    this.tweens.add({ targets: [this.headJoe, this.headGeorge], angle: 0, duration: 120 })
    this.tweens.add({ targets: this.barFill, alpha: 0.4, duration: 80, yoyo: true, repeat: 1 })

    if (this.destination === 'hub') {
      // Title → Hub: just fade out then start hub
      this.time.delayedCall(300, () => {
        this.tweens.add({
          targets:  this.overlay,
          alpha:    1,
          duration: 400,
          ease:     'Quad.easeIn',
          onComplete: () => this.scene.start(SCENES.HUB),
        })
      })
      return
    }

    // Campaign with real boards → launch overlay
    if (this.hasBoards) {
      const fadeOut = [this.nameText, this.barBg, this.barFill, this.headJoe, this.headGeorge]
      this.tweens.add({ targets: fadeOut, alpha: 0, duration: 250, delay: 150 })

      this.time.delayedCall(500, () => {
        this.tweens.add({
          targets:  this.overlay,
          alpha:    1,
          duration: 350,
          ease:     'Quad.easeIn',
          onComplete: () => {
            if (window.__openCampaign) window.__openCampaign(this.campaignId)
            window.__returnToHub = () => {
              this.tweens.add({ targets: this.overlay, alpha: 0, duration: 500 })
              this.scene.start(SCENES.HUB)
            }
          },
        })
      })
      return
    }

    // Campaign with no boards → placeholder card
    const fadeOut = [this.barBg, this.barFill, this.headJoe, this.headGeorge]
    this.tweens.add({ targets: fadeOut, alpha: 0, duration: 250, delay: 150 })

    this.time.delayedCall(350, () => {
      this.campaignCard.forEach((obj, i) => {
        this.tweens.add({ targets: obj, alpha: 1, duration: 280, delay: i * 70, ease: 'Back.easeOut' })
      })
      this.time.delayedCall(500, () => {
        this.tweens.add({
          targets:  this.continuePrompt,
          alpha:    1,
          duration: 280,
          onComplete: () => {
            this.tweens.add({
              targets: this.continuePrompt, alpha: 0,
              duration: 550, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
            })
            this.ready = true
          },
        })
      })
    })
  }

  _continue() {
    if (!this.ready) return
    this.ready = false
    this.tweens.add({
      targets:  this.overlay,
      alpha:    1,
      duration: 450,
      ease:     'Quad.easeIn',
      onComplete: () => this.scene.start(SCENES.HUB),
    })
  }

  update() {
    if (this.ready) {
      if (Phaser.Input.Keyboard.JustDown(this.enterKey) ||
          Phaser.Input.Keyboard.JustDown(this.escKey)) {
        this._continue()
      }
    }
  }

  _hexToRgbString(hex) {
    const r = (hex >> 16) & 0xff
    const g = (hex >> 8)  & 0xff
    const b =  hex        & 0xff
    return `rgb(${r},${g},${b})`
  }
}
