/**
 * Multi-constraint ship survival telemetry: Oxygen life-support days, Hull shield integrity,
 * and Chemical Delta-V reserve affected by cargo tonnage and Mira's rationing bonus.
 */

export function createSurvivalState() {
  return {
    oxygenDays: 31,
    maxOxygenDays: 45,
    hullPct: 88,
    deltaVMs: 840,
  };
}

export function stepSurvivalSystems(state, flareEval, dt) {
  const s = state.survival;
  if (!s) return;
  const airRate = 0.22 * (1 - state.crewBonuses.o2Reduction);
  s.oxygenDays = Math.max(0, s.oxygenDays - airRate * dt);
  if (flareEval && flareEval.overheating) {
    s.hullPct = Math.max(0, s.hullPct - flareEval.hullDrainPerSec * dt);
  }
}

export function computeDeltaVReserve(fuelTons, cargoTons, massReduction = 0) {
  const dryMass = 9.0 + cargoTons * (1 - massReduction);
  const wetMass = dryMass + Math.max(0, fuelTons);
  const isp = 520;
  return Math.round(isp * Math.log(wetMass / Math.max(1, dryMass)));
}

export function computeDropDeltaVGain(fuelTons, cargoTons, dropMassTons, massReduction = 0) {
  const before = computeDeltaVReserve(fuelTons, cargoTons, massReduction);
  const after = computeDeltaVReserve(fuelTons, Math.max(0, cargoTons - dropMassTons), massReduction);
  return Math.max(0, after - before);
}
