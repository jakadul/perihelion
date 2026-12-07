/**
 * 28-System, 112-World Concentric Solar Atlas across 6 Luminosity Rings (1x to 6x).
 * Pushing further outward weakens photonic sails past Ring 4 (The Light Line) while multiplying relic yields up to 6x.
 */

import { SYSTEM_NAME_BANDS } from '../data/system-catalog.js';
import { RING_RULES } from '../data/ring-rules.js';
import { distance2D } from '../physics/orbital-math.js';

const SYSTEM_NAMES = SYSTEM_NAME_BANDS;
const RING_RADII = RING_RULES.map((r) => r.radius);

export function generateStarAtlas(seed = 1) {
  const systems = [];
  let id = 0;
  const cx = 310;
  const cy = 435;

  for (let ringIdx = 0; ringIdx < SYSTEM_NAMES.length; ringIdx++) {
    const names = SYSTEM_NAMES[ringIdx];
    const radius = RING_RADII[ringIdx];
    const ring = ringIdx + 1;
    for (let k = 0; k < names.length; k++) {
      const angle = (k / names.length) * Math.PI * 2 + ringIdx * 0.52 + 0.16 + (seed % 3) * 0.04;
      const x = Math.round(cx + Math.cos(angle) * radius);
      const y = Math.round(cy + Math.sin(angle) * radius);
      const sysId = `sys-${id}`;
      systems.push({
        id: sysId,
        index: id,
        name: names[k],
        ring,
        multiplier: ring,
        x,
        y,
        worldsCount: ring >= 4 ? 5 : 4,
        moonsCount: 3,
        isHome: id === 0,
        isSingularity: ring === 6 && k === 0,
        charted: id < 11,
        unlocked: ring <= 4 || (ring === 5 && k === 0) || (ring === 6 && k === 0),
        jumpFuelBase: 6 + ring * 2,
        jumpDaysBase: Number((1.1 + ring * 0.35).toFixed(1)),
      });
      id++;
    }
  }

  // Build constellation jump lanes between neighbouring rings
  const lanes = [];
  for (let i = 0; i < systems.length; i++) {
    for (let j = i + 1; j < systems.length; j++) {
      const a = systems[i];
      const b = systems[j];
      const d = distance2D(a.x, a.y, b.x, b.y);
      if (d < 126 && Math.abs(a.ring - b.ring) <= 1) {
        lanes.push([a.id, b.id]);
      }
    }
  }

  return {
    centerX: cx,
    centerY: cy,
    ringRadii: RING_RADII,
    systems,
    lanes,
    totalWorlds: systems.reduce((sum, s) => sum + s.worldsCount, 0),
    totalBodies: systems.reduce((sum, s) => sum + s.worldsCount + (s.moonsCount || 0), 0),
  };
}

export function findSystemById(atlas, id) {
  return atlas.systems.find((s) => s.id === id) || atlas.systems[0];
}

export function computeJumpQuote(fromSys, toSys, cargoMassTons, engineerBonus = 0) {
  const ringJump = Math.abs(toSys.ring - fromSys.ring) + 1;
  const massFactor = 1 + cargoMassTons * 0.08;
  const fuel = Math.max(4, Math.round((5 + ringJump * 3.5) * massFactor * (1 - engineerBonus)));
  const days = Number((0.9 + ringJump * 0.8).toFixed(1));
  return { fuel, days };
}
