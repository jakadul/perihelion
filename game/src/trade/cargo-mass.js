/**
 * Cargo hold management, relic tonnage, unbanked haul valuation, and emergency jettison.
 */

export function totalCargoMass(cargo) {
  return Number(cargo.reduce((acc, item) => acc + item.mass, 0).toFixed(1));
}

export function totalUnbankedValue(cargo) {
  return cargo.reduce((acc, item) => acc + item.value, 0);
}

export function addSpecimenToHold(state, specimen) {
  if (state.cargo.length >= state.holdCapacity) {
    return { added: false, reason: 'HOLD FULL — Jettison [X] a specimen first' };
  }
  state.cargo.push({ ...specimen });
  state.codexDiscovered.add(specimen.codexId);
  state.discoveriesLog.unshift({
    id: specimen.id,
    name: specimen.name,
    ring: specimen.ring,
    source: specimen.source,
    value: specimen.value,
    unlockText: specimen.unlockText || '',
    day: Math.round(state.day),
  });
  if (specimen.unlocksSystemId) {
    state.unlockedSystems.add(specimen.unlocksSystemId);
  }
  return { added: true };
}

export function jettisonHeaviestSpecimen(state) {
  if (!state.cargo.length) return null;
  let idx = 0;
  for (let i = 1; i < state.cargo.length; i++) {
    if (state.cargo[i].mass > state.cargo[idx].mass) idx = i;
  }
  const [dropped] = state.cargo.splice(idx, 1);
  state.jettisoned.push({
    ...dropped,
    day: Math.round(state.day),
    savedRun: true,
  });
  return dropped;
}
