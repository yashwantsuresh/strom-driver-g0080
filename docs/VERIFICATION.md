# Verification report

## Local production check

`npm test` completed **10/10 passing tests** against the final gameplay modules. `npm run build` completed successfully. The static build contains the HTML, styles, ES modules and five original WebP assets.

### Complete driving simulations

The test driver applies acceleration, braking and steering inputs to the actual arcade physics, then runs the actual storm and checkpoint logic at 120 updates per second.

| Circuit | Required laps | Completed | Simulated race time | Health | Score |
|---|---:|---:|---:|---:|---:|
| STROM INITIATION | 3 | 3 | 29.27 s | 100% | 4,750 |
| TEMPEST CIRCUIT | 5 | 5 | 64.25 s | 64% | 6,850 |
| THUNDER APOCALYPSE | 7 | 7 | 85.60 s | 78% | 14,175 |

Additional assertions passed for opposite-lane hazard clearance, damage and invulnerability, score and combo behavior, finish-line shortcut rejection, wrong-way checkpoint rejection, record persistence, unlock persistence, reverse and nitro recharge.

### Chrome browser checks

The repeatable browser test launched the local game in headless Chrome at 1440×900, with a final responsive check at 760×800. It passed all three circuits' countdown, simultaneous acceleration and boost, lightning strike, pause timer freeze and restart assertions. It also verified keyboard menu navigation, locked levels, settings persistence, canvas bounds and zero detected page or HTTP errors. The later levels used an unlock fixture for browser smoke coverage. Full lap completion and unlock persistence were independently verified by the gameplay tests above.

## Screenshots

Captured from the running game in Chrome during browser verification.

- [Main menu](screenshots/menu.webp)
- [STROM INITIATION](screenshots/level-1.webp)
- [TEMPEST CIRCUIT](screenshots/level-2.webp)
- [THUNDER APOCALYPSE](screenshots/level-3.webp)

## Remaining verification scope

The complete lap runs are automated simulation results. Human playthrough and subjective audio mix review, Firefox/Safari compatibility and a physical low-end-device performance benchmark have not been performed. Gameplay requires keyboard controls. No blocking issue was observed in the verified Chrome and simulation scope.
