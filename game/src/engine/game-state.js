/**
 * Core expedition state factory and deterministic scene hydration for live gameplay and captures.
 */

import { createCoronalFlare } from '../solar/coronal-flare.js';
import { createRivalVespid } from '../rival/rival-vespid.js';
import { createActiveCrew, aggregateCrewBonuses } from '../crew/crew-roster.js';
import { buildCodexCatalog } from '../codex/relic-codex.js';
import { createRefitInventory, aggregateRefitBonuses } from '../refits/ship-refits.js';
import { generateStarAtlas, findSystemById } from '../atlas/star-atlas.js';
import { createAbyssEncounter } from '../atlas/aphelion-abyss.js';
import { buildSystemBodies } from '../world/system-builder.js';
import { createCommissions } from '../trade/commissions.js';
import { generateStarfield } from '../render/backdrop-renderer.js';
import { applyShotState } from './shot-hydrator.js';
import { createSurvivalState } from '../physics/oxygen-hull.js';
import { createCryoWeather } from '../rover/cryo-weather.js';
import { SITE_KINDS } from '../data/site-kinds.js';
import { DEEP_EVENTS } from '../data/deep-events.js';

export function createInitialState(seed = 1, expedition = 4) {
  const atlas = generateStarAtlas(seed);
  const startSystem = atlas.systems.find((s) => s.name === 'SOLARIS REACH') || atlas.systems[12];
  const bodies = buildSystemBodies(startSystem, seed);
  const crew = createActiveCrew();
  const refits = createRefitInventory();
  const codexCatalog = buildCodexCatalog();
  const codexDiscovered = new Set(codexCatalog.slice(0, 11).map((c) => c.id));

  const cargo = [
    { id: 'c-coral', codexId: 'cx-0', name: 'Solar Coral', ring: 3, source: 'R3', value: 420, mass: 0.5 },
    { id: 'c-amber', codexId: 'cx-4', name: 'Amber Core', ring: 3, source: 'Khor', value: 380, mass: 1.2 },
    {
      id: 'c-relay',
      codexId: 'cx-8',
      name: 'Relay Key',
      ring: 4,
      source: 'Ring 4',
      value: 620,
      mass: 0.5,
      unlockText: 'Unlocks Ring-5 Thalassa & Ring-6 Abyss (×6)',
    },
    { id: 'c-spore', codexId: 'cx-12', name: 'Glass Spore', ring: 4, source: 'Ring 4', value: 420, mass: 0.5 },
    { id: 'c-quartz', codexId: 'cx-16', name: 'Sunlit Quartz', ring: 2, source: 'Ember', value: 260, mass: 0.5 },
  ];

  const discoveriesLog = [
    { id: 'd1', name: 'Solar Coral (R3)', ring: 3, value: 420 },
    { id: 'd2', name: 'Amber Core (Khor)', ring: 3, value: 380 },
    { id: 'd3', name: 'Relay Key', ring: 4, value: 620, unlockText: 'Unlocks Ring-5 Thalassa & Ring-6 Abyss (×6)' },
  ];

  const state = {
    seed,
    expedition,
    mode: 'flight',
    time: 0,
    day: 18,
    maxDays: 40,
    oxygenDays: 31,
    survival: createSurvivalState(),
    siteKinds: SITE_KINDS,
    deepEvents: DEEP_EVENTS,
    weather: createCryoWeather('ice'),
    flareSurfed: false,
    fuel: 28,
    maxFuel: 60,
    holdCapacity: 8,
    bankedCodex: 4820,
    slingshotFreeDv: 400,
    tradesCompleted: 0,
    sunX: -95,
    sunY: 385,
    atlas,
    currentSystemId: startSystem.id,
    atlasTargetSystemId: 'sys-23',
    bodies,
    selectedBodyId: 'cyrene-iv',
    ship: {
      x: 408,
      y: 418,
      vx: 0,
      vy: 0,
      heading: 0.28,
      thrusting: false,
      inShadow: false,
      sailLabel: '68% SUN',
      wake: [
        { x: 195, y: 265 },
        { x: 255, y: 332 },
        { x: 325, y: 382 },
        { x: 375, y: 406 },
      ],
    },
    flare: createCoronalFlare(308),
    rival: createRivalVespid(),
    crew,
    crewBonuses: aggregateCrewBonuses(crew),
    refits,
    refitBonuses: aggregateRefitBonuses(refits),
    codexCatalog,
    codexDiscovered,
    cargo,
    jettisoned: [],
    discoveriesLog,
    commissions: createCommissions(),
    abyss: createAbyssEncounter(),
    rover: null,
    eclipseWall: null,
    scanPulses: [],
    debris: [],
    routePlan: null,
    slingshotAnim: null,
    toast: '',
    toastTimer: 0,
    stars: generateStarfield(42 + seed),
    voyageLedger: null,
    showRefitsDrawer: false,
    frozenForShot: false,
  };

  return state;
}

export function hydrateShotMode(state, shotName) {
  applyShotState(state, shotName);
}

export function getCurrentSystem(state) {
  return findSystemById(state.atlas, state.currentSystemId);
}
