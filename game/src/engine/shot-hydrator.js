/**
 * Hydrates deterministic live mid-expedition states when loaded via ?shot=flight|rover|atlas|voyage.
 */

import { createRoverMission } from '../rover/surface-rover.js';
import { createEclipseWall } from '../rover/eclipse-wall.js';
import { createCryoWeather } from '../rover/cryo-weather.js';

export function applyShotState(state, shotName) {
  if (!shotName) return;
  state.frozenForShot = true;

  if (shotName === 'flight') {
    state.mode = 'flight';
    return;
  }

  if (shotName === 'rover') {
    const cyrene = state.bodies.find((b) => b.id === 'cyrene-iv') || state.bodies[0];
    state.day = 19;
    state.rover = createRoverMission(cyrene, state.seed, state.crewBonuses.drillMult, state.refitBonuses.roverCapBonus);
    state.rover.roverX = 590;
    state.rover.roverY = 520;
    state.rover.charge = 42;
    state.rover.drilling = true;
    state.rover.drillProgress = 0.62;
    state.eclipseWall = createEclipseWall(985, 13.5);
    state.eclipseWall.warnSeconds = 14;
    state.weather = createCryoWeather(cyrene.biome || 'ice');
    state.mode = 'rover';
    return;
  }

  if (shotName === 'atlas') {
    state.day = 29;
    state.fuel = 19;
    state.atlasTargetSystemId = 'sys-23';
    state.atlas.systems.forEach((sys, i) => {
      if (i < 16) sys.charted = true;
    });
    state.mode = 'atlas';
    return;
  }

  if (shotName === 'voyage') {
    state.day = 36;
    state.fuel = 11;
    state.survival.oxygenDays = 14;
    state.survival.hullPct = 86;
    state.flareSurfed = true;
    state.abyss.harvested = true;
    state.bankedCodex = 7160;
    state.slingshotFreeDv = 640;
    state.rival.playerWins = 8;
    state.rival.rivalWins = 5;
    state.atlas.systems.forEach((sys, i) => {
      if (i < 19) sys.charted = true;
    });
    state.commissions.forEach((c) => {
      c.progress = c.target;
      c.done = true;
    });
    state.codexDiscovered.clear();
    const shelvesLit = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 12, 13, 14, 15, 16, 17, 18, 19];
    for (const sh of shelvesLit) {
      const idx = sh * 4;
      if (state.codexCatalog[idx]) state.codexDiscovered.add(state.codexCatalog[idx].id);
    }
    for (let extra = 0; extra < 9; extra++) {
      const idx = extra * 4 + 1;
      if (state.codexCatalog[idx]) state.codexDiscovered.add(state.codexCatalog[idx].id);
    }
    state.jettisoned.push({ name: 'Amber Core', value: 380, mass: 1.2, day: 21, savedRun: true });
    state.mode = 'voyage';
  }
}
