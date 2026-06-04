import { useEffect, useRef, useCallback } from 'react'
import { getCampaignById } from '../lib/campaigns/registry'
import { resetBridge } from '../lib/campaigns/bridge'

/**
 * CampaignOverlay — Phase 3
 * ──────────────────────────
 * Full-screen overlay that appears over the Phaser canvas when a campaign
 * is selected. Split into two panels:
 *
 *   LEFT STRIP  (~18% width)
 *     A separate small Phaser game instance running CampaignScene.
 *     Handles: UFO/mechanic visuals, keyboard scroll control, Escape.
 *
 *   RIGHT PANEL (~82% width)
 *     Normal HTML scrollable div containing the campaign boards as <img> tags.
 *     Handles: mouse wheel, trackpad, scrollbar.
 *
 * The two sides stay in sync via window.campaignBridge:
 *   Phaser emits 'scroll' { ratio } → React scrolls the content div
 *   React emits 'scrolled' { ratio } → Phaser moves the mechanic
 *
 * Props:
 *   campaignId  {number}   — which campaign to show
 *   onExit      {function} — called when user exits (Escape or back button)
 *
 * ADDING A NEW CAMPAIGN
 * ──────────────────────
 * Add the campaign to /lib/campaigns/registry.js.
 * Drop boards in /public/assets/campaigns/<slug>/.
 * No changes to this component needed.
 */
export default function CampaignOverlay({ campaignId, onExit }) {
  const stripRef      = useRef(null)   // div for the Phaser strip canvas
  const scrollRef     = useRef(null)   // the scrollable content div
  const phaserRef     = useRef(null)   // Phaser.Game instance
  const syncingRef    = useRef(false)  // prevents scroll feedback loop

  const campaign = getCampaignById(campaignId)

  // ─────────────────────────────────────────
  //  MOUNT: init Phaser strip + bridge
  // ─────────────────────────────────────────
  useEffect(() => {
    if (!campaign || !stripRef.current) return

    // Fresh bridge for this campaign session
    resetBridge()
    const bridge = window.campaignBridge

    // ── React listens for Phaser scroll ───────
    const unsubScroll = bridge.on('scroll', ({ ratio }) => {
      if (!scrollRef.current || syncingRef.current) return
      syncingRef.current = true
      const el  = scrollRef.current
      const max = el.scrollHeight - el.clientHeight
      el.scrollTop = max * ratio
      syncingRef.current = false
    })

    // ── React listens for Phaser exit ─────────
    const unsubExit = bridge.on('exit', () => {
      onExit()
    })

    // ── Init Phaser strip ─────────────────────
    let game = null
    const initStrip = async () => {
      const Phaser = (await import('phaser')).default
      const { default: CampaignScene } = await import('../lib/game/scenes/CampaignScene')

      game = new Phaser.Game({
        type:            Phaser.AUTO,
        width:           stripRef.current.offsetWidth,
        height:          stripRef.current.offsetHeight,
        parent:          stripRef.current,
        backgroundColor: campaign.theme.stripBgColour,
        transparent:     false,
        physics:         { default: 'arcade', arcade: { gravity: { y: 0 }, debug: false } },
        scale: {
          mode:       Phaser.Scale.FIT,
          autoCenter: Phaser.Scale.CENTER_BOTH,
        },
        scene: [CampaignScene],
      })

      // Start the scene with campaign config
      game.events.once('ready', () => {
        game.scene.start('CampaignScene', { campaignConfig: campaign })
      })

      phaserRef.current = game
    }

    initStrip()

    return () => {
      unsubScroll()
      unsubExit()
      if (phaserRef.current) {
        phaserRef.current.destroy(true)
        phaserRef.current = null
      }
    }
  }, [campaign, onExit])

  // ─────────────────────────────────────────
  //  SCROLL HANDLER: content panel → Phaser
  // ─────────────────────────────────────────
  const handleScroll = useCallback(() => {
    if (!scrollRef.current || syncingRef.current) return
    const el    = scrollRef.current
    const max   = el.scrollHeight - el.clientHeight
    if (max <= 0) return
    const ratio = el.scrollTop / max
    if (window.campaignBridge) {
      syncingRef.current = true
      window.campaignBridge.emit('scrolled', { ratio })
      syncingRef.current = false
    }
  }, [])

  if (!campaign) return null

  const { theme, boards, label } = campaign

  return (
    <div style={styles.overlay}>

      {/* ── LEFT STRIP — Phaser canvas ─────────── */}
      <div
        ref={stripRef}
        style={{
          ...styles.strip,
          background: theme.stripBgColour,
        }}
      />

      {/* ── RIGHT PANEL — scrollable content ───── */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        style={{
          ...styles.contentPanel,
          background: theme.bgColour,
        }}
      >
        {/* Campaign heading */}
        <div style={styles.heading}>
          <span style={{ ...styles.headingText, color: `#${theme.accentColour.toString(16).padStart(6, '0')}` }}>
            {label}
          </span>
        </div>

        {/* Campaign boards */}
        {boards.length > 0 ? (
          boards.map((src, i) => (
            <div key={i} style={styles.boardWrapper}>
              <img
                src={src}
                alt={`${label} — board ${i + 1}`}
                style={styles.boardImage}
                loading={i < 2 ? 'eager' : 'lazy'}
                draggable={false}
              />
            </div>
          ))
        ) : (
          <div style={styles.placeholder}>
            <p style={styles.placeholderText}>Campaign boards coming soon.</p>
          </div>
        )}

        {/* Bottom padding so last board isn't flush against bottom */}
        <div style={{ height: 80 }} />
      </div>

    </div>
  )
}

// ─────────────────────────────────────────
//  STYLES
// ─────────────────────────────────────────
const STRIP_WIDTH = '18%'
const PANEL_WIDTH = '82%'

const styles = {
  overlay: {
    position:   'fixed',
    inset:       0,
    display:    'flex',
    flexDirection: 'row',
    zIndex:     100,
    overflow:   'hidden',
  },

  strip: {
    width:     STRIP_WIDTH,
    flexShrink: 0,
    position:  'relative',
    overflow:  'hidden',
  },

  contentPanel: {
    width:      PANEL_WIDTH,
    height:     '100%',
    overflowY:  'scroll',
    overflowX:  'hidden',
    // Show browser scrollbar
    scrollbarWidth: 'thin',
    scrollbarColor: '#444466 #0a0a14',
  },

  heading: {
    padding:    '32px 40px 16px',
    borderBottom: '1px solid rgba(255,255,255,0.07)',
  },

  headingText: {
    fontFamily:    '"Press Start 2P", monospace',
    fontSize:      '18px',
    letterSpacing: '2px',
    textTransform: 'uppercase',
  },

  boardWrapper: {
    width:   '100%',
    padding: '0',
    lineHeight: 0,
  },

  boardImage: {
    width:      '100%',
    height:     'auto',
    display:    'block',
    userSelect: 'none',
    // Thin separator between boards
    borderBottom: '1px solid rgba(255,255,255,0.04)',
  },

  placeholder: {
    display:        'flex',
    alignItems:     'center',
    justifyContent: 'center',
    height:         '60vh',
  },

  placeholderText: {
    fontFamily: 'monospace',
    color:      '#446',
    fontSize:   '14px',
  },
}
