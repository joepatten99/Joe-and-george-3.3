# Joe & George — Portfolio Game

A 2D platformer portfolio site built with Next.js + Phaser 3.

## Quick Start

```bash
npm install
npm run dev
# Open http://localhost:3000
```

## Controls

| Action        | Keys                        |
|---------------|-----------------------------|
| Move Left     | `A` / `←`                   |
| Move Right    | `D` / `→`                   |
| Jump          | `W` / `↑` / `Space`         |
| Drop Through  | `S` / `↓` (while standing)  |
| Interact      | `Enter`                     |
| Back          | `Escape`                    |

## Project Structure

```
joe-and-george/
├── pages/
│   ├── index.js          ← Entry point (loads game)
│   ├── _app.js           ← Global styles
│   └── _document.js      ← Font loading (Press Start 2P)
│
├── components/
│   └── GameCanvas.jsx    ← Phaser mount/unmount wrapper
│
├── lib/
│   ├── session.js        ← Character assignment (sessionStorage)
│   └── game/
│       ├── config.js     ← Phaser game config
│       ├── constants.js  ← ALL tunable values (physics, layout, assets)
│       │
│       ├── scenes/
│       │   ├── TitleScene.js   ← Title screen + press-enter flow
│       │   └── HubScene.js     ← Campaign hub world
│       │
│       ├── entities/
│       │   └── Player.js       ← Movement, coyote time, jump buffer
│       │
│       └── utils/
│           ├── InputManager.js     ← Unified key bindings
│           └── TransitionManager.js ← Fade-to-black transitions
│
├── public/
│   └── assets/
│       ├── ui/
│       │   └── title-screen.png    ← SWAP: title background image
│       ├── sprites/                ← SWAP: Joe & George sprite sheets
│       ├── tiles/                  ← SWAP: platform & ground tiles
│       └── campaigns/              ← SWAP: campaign tile artwork
│
└── styles/
    └── globals.css
```

## Swapping Assets

All asset keys are defined in `lib/game/constants.js` under `ASSETS`.

### Characters
In `Player.js`, replace the placeholder rectangle with:
```js
this.sprite = scene.physics.add.sprite(x, y, ASSETS.PLAYER_JOE)
scene.physics.add.existing(this.sprite)
```
Then add spritesheet animations in the scene's `create()`.

### Platforms / Ground
In `HubScene._buildPlatform()` and `_buildGround()`, swap:
```js
const tile = this.platformGroup.create(x, y, ASSETS.PLATFORM)
```
...with your tile image loaded via:
```js
this.load.image(ASSETS.PLATFORM, '/assets/tiles/platform.png')
```

### Campaign Tiles
In `HubScene._addCampaignTile()`, replace:
```js
const icon = this.add.image(tileX, tileY, ASSETS.CAMPAIGN_TILE)
```
...with a campaign-specific key:
```js
const icon = this.add.image(tileX, tileY, `campaign-${platformDef.id}`)
```

## Physics Tuning

All values in `lib/game/constants.js` under `PLAYER`:
- `WALK_SPEED` — max horizontal speed
- `COYOTE_TIME` — ms of forgiveness after walking off edge
- `JUMP_BUFFER` — ms a jump input is remembered before landing
- `VARIABLE_JUMP_GRAVITY` — extra downward pull on short-tap jump

## Adding Campaign Scenes

When ready:
1. Create `lib/game/scenes/CampaignScene.js`
2. Import it in `lib/game/config.js` and add to `scenes: []`
3. In `HubScene._selectCampaign()`, uncomment:
   ```js
   this.scene.start(SCENES.CAMPAIGN, { id: tile.id })
   ```

## Character Assignment

On load, a character (`joe` or `george`) is randomly assigned and stored in `sessionStorage`.
To force a specific character during development:
```js
sessionStorage.setItem('jag_character', 'joe')
```
