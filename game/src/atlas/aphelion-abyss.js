/**
 * Ring-6 Aphelion Abyss Singularity encounter.
 * At 0% sunlight, photonic sails go dead; commanders must choose between an expensive direct burn,
 * a high-skill event-horizon slingshot (+240 m/s FREE, harvesting the +2,100 Abyss Core), or aborting home.
 */

export function createAbyssEncounter() {
  return {
    id: 'aphelion-abyss',
    name: 'APHELION ABYSS',
    ring: 6,
    sunlightPct: 0,
    directFuel: 28,
    directDays: 1.1,
    slingFuel: 4,
    slingDays: 2.6,
    freeDv: 209,
    coreValue: 2100,
    coreMass: 0.8,
    harvested: false,
    phase: 0,
  };
}

export function resolveAbyssChoice(state, choiceKey) {
  const abyss = state.abyss;
  if (choiceKey === 'direct') {
    if (state.fuel < abyss.directFuel) {
      state.fuel = Math.max(0, state.fuel - abyss.directFuel);
      state.day += abyss.directDays;
      return { ok: false, stranded: true, message: 'Direct burn exhausted chemical fuel — stranded in Ring 6!' };
    }
    state.fuel -= abyss.directFuel;
    state.day += abyss.directDays;
    abyss.harvested = true;
    return { ok: true, stranded: false, harvested: true, freeDv: 0, message: 'Brute-forced Abyss Core (-28 t fuel)' };
  }

  if (choiceKey === 'sling') {
    const fuelCost = Math.max(2, Math.round(abyss.slingFuel * (1 - state.crewBonuses.umbraReduction)));
    const dv = Math.round(abyss.freeDv * (1 + state.crewBonuses.slingBonus));
    state.fuel = Math.max(0, state.fuel - fuelCost);
    state.day += abyss.slingDays;
    state.slingshotFreeDv += dv;
    abyss.harvested = true;
    return {
      ok: true,
      stranded: false,
      harvested: true,
      freeDv: dv,
      message: `HORIZON SLING +${dv} m/s FREE · Harvested Aphelion Core (+${abyss.coreValue} DATA)!`,
    };
  }

  return { ok: true, stranded: false, harvested: false, freeDv: 0, message: 'Aborted Ring-6 run; plotting sunlit return.' };
}
