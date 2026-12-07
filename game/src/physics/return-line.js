/**
 * The Light Line & Return-Burn calculator.
 * Compares onboard chemical fuel against exact fuel required to return safely to Home Anchorage,
 * accounting for current ring depth, total hauled cargo mass, and installed refits.
 */

export function computeReturnTelemetry({
  fuel,
  ring,
  cargoMassTons,
  massPenaltyReduction = 0,
  umbraFuelReduction = 0,
}) {
  const baseRingReturn = [6, 10, 13, 15, 22, 30][Math.max(0, Math.min(5, ring - 1))];
  const massRate = 7.5 * (1 - massPenaltyReduction);
  const cargoFuelPenalty = cargoMassTons * massRate;
  const rawHomeCost = (baseRingReturn + cargoFuelPenalty) * (1 - umbraFuelReduction * 0.08);
  const homeCost = Math.round(rawHomeCost);
  const spare = Math.round(fuel - homeCost);
  const shortBy = spare < 0 ? Math.abs(spare) : 0;
  const massBurnPct = Math.round((cargoFuelPenalty / Math.max(1, baseRingReturn)) * 100);

  return {
    fuel: Math.round(fuel),
    homeCost,
    spare,
    shortBy,
    isShort: shortBy > 0,
    pastLightLine: ring >= 4,
    massBurnPct,
  };
}

export function previewDropHeaviest({
  fuel,
  ring,
  cargo,
  massPenaltyReduction = 0,
  umbraFuelReduction = 0,
}) {
  if (!cargo.length) return null;
  let heaviestIdx = 0;
  for (let i = 1; i < cargo.length; i++) {
    if (cargo[i].mass > cargo[heaviestIdx].mass) heaviestIdx = i;
  }
  const item = cargo[heaviestIdx];
  const currentMass = cargo.reduce((s, c) => s + c.mass, 0);
  const afterMass = Math.max(0, currentMass - item.mass);
  const after = computeReturnTelemetry({
    fuel,
    ring,
    cargoMassTons: afterMass,
    massPenaltyReduction,
    umbraFuelReduction,
  });
  return {
    index: heaviestIdx,
    item,
    afterHomeCost: after.homeCost,
    afterSpare: after.spare,
    becomesSafe: !after.isShort,
  };
}
