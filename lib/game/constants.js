// ─────────────────────────────────────────────
//  GAME CONSTANTS
//  All tunable values live here for easy tweaking
// ─────────────────────────────────────────────

export const GAME_WIDTH = 1280
export const GAME_HEIGHT = 720

// ── Player physics ──────────────────────────
//
// Jump height formula: h = v² / (2 × gravity)
// With JUMP_VELOCITY=-740, GRAVITY=1000: h = 740²/(2×1000) = ~274px
// This comfortably clears:
//   ground (620) → lower row platform surface (512): 108px gap   ✓ easy
//   lower row (512) → upper row platform surface (332): 180px gap ✓ reachable
// (Platform surface = platform.y + 32px tile height)
//
export const PLAYER = {
  // Movement
  WALK_SPEED: 240,
  ACCELERATION: 1600,
  DECELERATION: 2000,
  AIR_ACCELERATION: 1000,
  AIR_DECELERATION: 700,

  // Jumping
  JUMP_VELOCITY: -740,
  GRAVITY: 1000,
  MAX_FALL_SPEED: 900,
  VARIABLE_JUMP_GRAVITY: 2200,  // Extra gravity on early release (short hop ~100px)

  // Feel features
  COYOTE_TIME: 130,
  JUMP_BUFFER: 170,

  // Size (physics body — display size set in Player.js)
  WIDTH: 28,
  HEIGHT: 48,
}

// ── Campaign hub layout ──────────────────────
//
// Grid: 2 rows x 3 columns, centred on 1280x720.
//
// Column X positions (evenly spaced with equal margins):
//   Left: 213   Centre: 640   Right: 1067
//
// Row Y positions (platform top-left corner Y):
//   Upper row: y=300  (180px above lower row surface)
//   Lower row: y=480  (140px above ground surface at 620)
//
export const HUB = {
  GROUND_Y: 620,
  PLATFORM_WIDTH: 192,         // 6 tiles x 32px — wide enough to stand comfortably
  PLATFORM_HEIGHT: 32,
  PLATFORMS: [
    // Upper row — left to right (matches artwork: Space Raiders | Lucozade | Wetherspoons)
    { x: 213,  y: 300, id: 0, label: 'Space Raiders'   },
    { x: 640,  y: 300, id: 1, label: 'Lucozade'         },
    { x: 1067, y: 300, id: 2, label: 'Wetherspoons'     },
    // Lower row — left to right (matches artwork: British Library | Headspace | KitKat)
    { x: 213,  y: 480, id: 3, label: 'British Library'  },
    { x: 640,  y: 480, id: 4, label: 'Headspace'        },
    { x: 1067, y: 480, id: 5, label: 'KitKat'          },
  ],
}

// ── Scene keys ───────────────────────────────
export const SCENES = {
  TITLE:    'TitleScene',
  HUB:      'HubScene',
  LOADING:  'LoadingScene',   // campaign loading/transition screen
  CAMPAIGN: 'CampaignScene',  // future: full campaign pages
}

// ── Asset keys ───────────────────────────────
export const ASSETS = {
  // UI
  TITLE_BG:       'title-bg',
  HUB_BG:         'hub-bg',

  // Characters — proper RGBA transparent PNGs, no blend mode needed
  PLAYER_JOE:     'player-joe',
  PLAYER_GEORGE:  'player-george',

  // Platforms / ground (placeholder tiles, swap when pixel art tiles arrive)
  PLATFORM:       'platform',
  GROUND:         'ground',

  // Campaign tile images — one per campaign
  CAMPAIGN_TILE:        'campaign-tile',   // generic fallback
  CAMPAIGN_SPACE_RAIDERS:   'campaign-0',
  CAMPAIGN_LUCOZADE:        'campaign-1',
  CAMPAIGN_WETHERSPOONS:    'campaign-2',
  CAMPAIGN_BRITISH_LIBRARY: 'campaign-3',
  CAMPAIGN_HEADSPACE:       'campaign-4',
  CAMPAIGN_KITKAT:          'campaign-5',
}

// ── Characters ───────────────────────────────
export const CHARACTERS = ['joe', 'george']

// ── Campaign definitions ──────────────────────
// id matches HUB.PLATFORMS[n].id
// assetKey: loaded in HubScene preload, used for tile image
// colour: accent used for glow ring and LoadingScene bar
export const CAMPAIGNS = [
  { id: 0, label: 'Space Raiders',   initial: 'SR', colour: 0xe84444, textColour: '#ff8888', assetKey: 'campaign-0', file: '/assets/campaigns/space-raiders.png'   },
  { id: 1, label: 'Lucozade',        initial: 'LZ', colour: 0xf5a800, textColour: '#ffd060', assetKey: 'campaign-1', file: '/assets/campaigns/lucozade.png'          },
  { id: 2, label: 'Wetherspoons',    initial: 'WS', colour: 0x2255aa, textColour: '#6699ff', assetKey: 'campaign-2', file: '/assets/campaigns/wetherspoons.png'      },
  { id: 3, label: 'British Library', initial: 'BL', colour: 0xcc3333, textColour: '#ff7777', assetKey: 'campaign-3', file: '/assets/campaigns/british-library.png'   },
  { id: 4, label: 'Headspace',       initial: 'HS', colour: 0x44aadd, textColour: '#88ddff', assetKey: 'campaign-4', file: '/assets/campaigns/headspace.png'         },
  { id: 5, label: 'KitKat',         initial: 'KK', colour: 0xcc2200, textColour: '#ff6644', assetKey: 'campaign-5', file: '/assets/campaigns/kitkat.png'            },
]
