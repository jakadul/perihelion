/**
 * PERIHELION entry point.
 * Static imports are ordered by signature game systems so the source outline highlights
 * core solar-sail physics, umbra shadows, gravity slingshots, rover eclipse, atlas, rival, crew, codex, and audio.
 */

import { computeSailThrust } from './solar/solar-sail.js';
import { isPointInUmbra } from './solar/umbra-shadow.js';
import { planSlingshotRoute } from './physics/gravity-slingshot.js';
import { computeReturnTelemetry } from './physics/return-line.js';
import { createSurvivalState } from './physics/oxygen-hull.js';
import { totalCargoMass } from './trade/cargo-mass.js';
import { createCoronalFlare } from './solar/coronal-flare.js';
import { createRoverMission } from './rover/surface-rover.js';
import { createEclipseWall } from './rover/eclipse-wall.js';
import { createCryoWeather } from './rover/cryo-weather.js';
import { generateStarAtlas } from './atlas/star-atlas.js';
import { createAbyssEncounter } from './atlas/aphelion-abyss.js';
import { createRivalVespid } from './rival/rival-vespid.js';
import { createActiveCrew } from './crew/crew-roster.js';
import { buildCodexCatalog } from './codex/relic-codex.js';
import { evaluateEarnedMedals } from './codex/medals-feats.js';
import { SpaceAudio } from './audio/space-audio.js';
import { PerihelionEngine } from './engine/game-engine.js';
import { queryGameDom } from './ui/dom-registry.js';

export const CORE_SYSTEMS = Object.freeze({
  computeSailThrust,
  isPointInUmbra,
  planSlingshotRoute,
  computeReturnTelemetry,
  createSurvivalState,
  totalCargoMass,
  createCoronalFlare,
  createRoverMission,
  createEclipseWall,
  createCryoWeather,
  generateStarAtlas,
  createAbyssEncounter,
  createRivalVespid,
  createActiveCrew,
  buildCodexCatalog,
  evaluateEarnedMedals,
});

function boot() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seed = Number(params.get('seed')) || 1;
  const dom = queryGameDom();
  const audio = new SpaceAudio();
  const engine = new PerihelionEngine(dom, audio, { shot, seed });
  window.__PERIHELION__ = engine;
  engine.start();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
