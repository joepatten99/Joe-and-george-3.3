/**
 * Campaign Registry
 * ─────────────────
 * Single source of truth for all campaign page configurations.
 *
 * Each campaign entry defines:
 *   id          — matches HUB.PLATFORMS id and CAMPAIGNS id in constants.js
 *   slug        — URL-safe identifier
 *   theme       — visual theme for the campaign page
 *   mechanic    — which left-strip mechanic to use (see CampaignScene)
 *   boards      — ordered array of image paths to display in the content area
 *
 * HOW TO ADD A NEW CAMPAIGN
 * ─────────────────────────
 * 1. Create a folder: /public/assets/campaigns/<slug>/
 * 2. Drop board images in as board-1.png, board-2.png, etc.
 * 3. Add an entry to CAMPAIGN_REGISTRY below.
 * 4. The CampaignOverlay and CampaignScene will pick it up automatically.
 *
 * MECHANICS (left-strip gameplay)
 * ────────────────────────────────
 *   'ufo'          — Space Raiders: UFO floats vertically, character inside
 *   'hopper'       — Headspace: Space hopper bounces (future)
 *   'platform'     — Generic coloured platform (Lucozade, BL, WS, KitKat)
 *   (add more as needed)
 *
 * THEME PROPERTIES
 * ────────────────
 *   bgColour       — CSS colour string for the content area background
 *   stripBgColour  — Left strip background colour
 *   accentColour   — Hex number for Phaser graphics accents
 *   starCount      — Number of background stars (0 = none)
 */

export const CAMPAIGN_REGISTRY = [
  // ── 0: Space Raiders ──────────────────────────────────────────
  {
    id:    0,
    slug:  'space-raiders',
    label: 'Space Raiders',
    mechanic: 'ufo',
    theme: {
      bgColour:       '#0a0a14',
      stripBgColour:  '#000008',
      accentColour:   0xf5c518,
      starCount:      120,
    },
    boards: [
      '/assets/campaigns/space-raiders/board-1.png',
      '/assets/campaigns/space-raiders/board-2.png',
      '/assets/campaigns/space-raiders/board-3.png',
      '/assets/campaigns/space-raiders/board-4.png',
      '/assets/campaigns/space-raiders/board-5.png',
      '/assets/campaigns/space-raiders/board-6.png',
      '/assets/campaigns/space-raiders/board-7.png',
      '/assets/campaigns/space-raiders/board-8.png',
    ],
  },

  // ── 1: Lucozade ───────────────────────────────────────────────
  // TODO: add boards to /public/assets/campaigns/lucozade/
  {
    id:    1,
    slug:  'lucozade',
    label: 'Lucozade',
    mechanic: 'platform',
    theme: {
      bgColour:       '#1a1200',
      stripBgColour:  '#0d0900',
      accentColour:   0xf5a800,
      starCount:      0,
    },
    boards: [], // placeholder — add board-1.png etc when ready
  },

  // ── 2: Wetherspoons ───────────────────────────────────────────
  {
    id:    2,
    slug:  'wetherspoons',
    label: 'Wetherspoons',
    mechanic: 'platform',
    theme: {
      bgColour:       '#0a0d1a',
      stripBgColour:  '#060810',
      accentColour:   0x2255aa,
      starCount:      0,
    },
    boards: [],
  },

  // ── 3: British Library ────────────────────────────────────────
  {
    id:    3,
    slug:  'british-library',
    label: 'British Library',
    mechanic: 'platform',
    theme: {
      bgColour:       '#1a0808',
      stripBgColour:  '#0d0404',
      accentColour:   0xcc3333,
      starCount:      0,
    },
    boards: [],
  },

  // ── 4: Headspace ──────────────────────────────────────────────
  {
    id:    4,
    slug:  'headspace',
    label: 'Headspace',
    mechanic: 'hopper',
    theme: {
      bgColour:       '#0d1a20',
      stripBgColour:  '#080f14',
      accentColour:   0x44aadd,
      starCount:      0,
    },
    boards: [],
  },

  // ── 5: KitKat ─────────────────────────────────────────────────
  {
    id:    5,
    slug:  'kitkat',
    label: 'KitKat',
    mechanic: 'platform',
    theme: {
      bgColour:       '#1a0500',
      stripBgColour:  '#0d0300',
      accentColour:   0xcc2200,
      starCount:      0,
    },
    boards: [],
  },
]

/**
 * Look up a campaign entry by its id.
 * Returns undefined if not found.
 */
export function getCampaignById(id) {
  return CAMPAIGN_REGISTRY.find(c => c.id === id)
}
