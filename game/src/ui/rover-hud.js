/**
 * Synchronizes the Playable Surface Rover HUD: charge vs return-to-lander line,
 * advancing eclipse countdown, seam info, and interactive [E] Drill / [L] Launch buttons.
 */

import { computeRoverReturnCost } from '../rover/surface-rover.js';
import { computeReturnTelemetry } from '../physics/return-line.js';
import { totalCargoMass } from '../trade/cargo-mass.js';

export function updateRoverHud(dom, state) {
  const rover = state.rover;
  const wall = state.eclipseWall;
  if (!rover || !wall) return;

  const ret = computeRoverReturnCost(rover);
  dom.roverTitle.textContent = `SURFACE ROVER · ${rover.planetName} (DAY ${Math.round(state.day)})`;
  if (ret.pastRoverLine) {
    dom.roverMath.textContent = `CHARGE ${ret.charge} · BACK ${ret.backCost} · SHORT ${ret.shortBy}`;
  } else {
    dom.roverMath.textContent = `CHARGE ${ret.charge} · BACK ${ret.backCost} · SPARE ${ret.spare}`;
  }
  dom.roverEclipse.textContent = wall.warnSeconds > 0 ? `ECLIPSE IN ${wall.warnSeconds} s` : 'ECLIPSE ENGULFED!';

  const nextMass = totalCargoMass(state.cargo) + (rover.seamExtracted ? 0 : rover.seamMass);
  const shipAfter = computeReturnTelemetry({
    fuel: state.fuel,
    ring: rover.ring,
    cargoMassTons: nextMass,
    massPenaltyReduction: state.refitBonuses.massReduction,
    umbraFuelReduction: state.crewBonuses.umbraReduction + state.refitBonuses.umbraReduction,
  });

  dom.roverSeamTitle.textContent = `${rover.seamName} · +${rover.seamValue} DATA (+${rover.seamMass} t)`;
  const shortTag = shipAfter.isShort ? `SHORT ${shipAfter.shortBy} t` : `+${shipAfter.spare} t SPARE`;
  dom.roverSeamSub.textContent = rover.seamExtracted
    ? `SEAM EXTRACTED! Drive back to Lander & press [L] Launch to Orbit`
    : `KAI bonus ×${state.crewBonuses.drillMult.toFixed(1)} active · Drilling pushes Ship Home burn to ${shipAfter.homeCost} t (${shortTag})`;

  dom.roverDrillBtn.textContent = rover.seamExtracted
    ? 'EXTRACTED ✓'
    : rover.drilling
      ? `DRILLING ${Math.round(rover.drillProgress * 100)}%`
      : '[E] DRILL SEAM';
}
