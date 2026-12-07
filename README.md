# PERIHELION

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/jakadul/perihelion/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/jakadul/perihelion/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

**Sunlight drives your sails, shadows burn fuel — slingshot sunlit giants into 28 star systems for up to 6x outer relics, deploy a surface rover before the eclipse wall hits, or jettison cargo to clear the Light Line home.**

## Core Loop
- **Photonic Sail vs. Umbra Shadow Physics:** Sunlight powers free sail thrust; entering a planet's geometric umbra shadow cone or pushing past Ring 4 (The Light Line) turns sails cold so every burn spends scarce chemical fuel.
- **Gravity-Assist Slingshots:** Curve around ringed gas giants and outer singularities for free delta-v (`SWING` bonus) instead of burning directly through dark umbra shadows.
- **Cargo Mass vs. Return-Line Tension:** Every relic hauled aboard adds ship mass and raises your Return-to-Home burn cost. When `FUEL < HOME`, either slingshot home, barter a relic with Rival Cutter *Vespid*, or jettison your heaviest specimen to save the expedition.
- **Playable Surface Rover Mode:** Land on scanned moons and drive a 6-wheel solar rover across alien terrain to laser-drill Iridium seams before the advancing Eclipse Shadow Wall cuts solar recharge to zero.
- **28-System Solar Atlas & Refit Hangar:** Chart 28 systems and 128 worlds (212 worlds & moons) across 6 concentric luminosity bands (`1x` to `6x`), complete Guild commissions, manage 14 specialist crew profiles across 3 live bridge watch roles, unlock 96 relics and 120 feats across 84 deep-space events, and install 20 ship refits across a 40-day voyage clock.

## Controls
- **Flight:** `W A S D` / Arrow keys to sail & burn, `Space` radial scan pulse, `E` deploy surface rover on scanned world, `X` jettison heaviest cargo, `T` / `R` answer Rival Cutter *Vespid* hails, `M` toggle 28-System Solar Atlas, `H` plot home burn.
- **Surface Rover:** `A` / `D` drive across terrain, `W` thruster hop, `E` laser drill relic seam, `L` launch back to orbit.
- **Atlas / Voyage:** Click any star system to plot slingshot jump, click refits to install, `Enter` launch next expedition.

## Run Locally
```bash
node serve.ts
# Open http://localhost:8080
```

## Build Dossier
```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License
MIT — see [LICENSE](./LICENSE).
