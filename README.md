# STROM DRIVER | GOO70

**Premium 2D arcade racer**

![Original cinematic key art](assets/hero.webp)

Race through three full overhead circuits in a lightning storm. The game uses HTML5 Canvas, vanilla ES modules, Web Audio, requestAnimationFrame and localStorage. All game logic runs in the browser.

## Play

- `npm start` opens the local game at http://127.0.0.1:4173/.
- Complete each circuit to unlock the next one.
- `npm run build` creates the static production game in `dist/`.

| Circuit | Difficulty | Laps | Conditions |
|---|---|---:|---|
| STROM INITIATION | Easy | 3 | Coastal circuit, tutorial, escalating lightning |
| TEMPEST CIRCUIT | Medium | 5 | Industrial mountains, heavy rain, moving electrical hazards, puddles |
| THUNDER APOCALYPSE | Extreme | 7 | Neon city, chain lightning, moving barriers, falling debris, blackouts, final-lap escalation |

## Keyboard controls

| Key | Action |
|---|---|
| W / ↑ | Accelerate |
| S / ↓ | Brake and reverse |
| A / D or ← / → | Steer |
| Space | Drift while steering |
| Shift | Nitro while accelerating |
| Escape | Pause, resume, back |
| R | Restart current race |
| M | Toggle mute |
| Enter | Confirm focused selection |
| W / S or ↑ / ↓ | Menu navigation |

## Scoring

| Event | Points |
|---|---:|
| Dodge | +100 |
| Perfect dodge | +250 |
| Lap | +500 |
| Damage-free lap | +1,000 |
| Drift reward | +35 |
| Collision | −100 |
| Lightning hit | −150 |

Consecutive dodges earn a multiplier up to ×4. Drift and dodge rewards restore nitro. Sequential checkpoints validate laps. Hazards telegraph orange, charge blue, then strike. Emitters stay inside a side-lane envelope so drivers can take the opposite lane.

## Architecture

- `src/tracks.js`, `math.js` — circuit geometry and arc-length interpolation.
- `src/car.js`, `storm.js`, `race-state.js` — driving, hazards, scoring, checkpoints.
- `src/scenery.js`, `road.js`, `car-art.js`, `storm-art.js`, `advanced-art.js`, `effects.js`, `renderer.js` — layered Canvas art.
- `src/audio.js`, `input.js`, `storage.js` — sound effects, key state, persistence.
- `src/game.js`, `hud.js`, `ui.js`, `main.js` — simulation, animation loop, lifecycle and interface.

## Verification

Run `npm install`, `npm test`, and `npm run build`. With the local server running, `npm run test:browser` exercises the UI using Chrome. Set CHROME_PATH for a different executable, GAME_URL for another host, or SCREENSHOT_DIR for screenshot output. Browser checks use an unlock fixture so every circuit can be exercised independently. The simulation tests drive the required laps using car inputs, checkpoints and storm logic.

See [development phases](docs/PHASES.md), [original art](docs/ART.md) and [verification report](docs/VERIFICATION.md).
