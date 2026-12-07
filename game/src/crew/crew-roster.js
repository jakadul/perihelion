/**
 * 12-Specialist Crew Roster (3 active on watch per expedition).
 * Crew members provide active flight, rover drilling, and umbra-efficiency modifiers.
 */

import { CREW_PROFILES } from '../data/crew-profiles.js';

export const CREW_ROSTER = CREW_PROFILES;

export function createActiveCrew() {
  return CREW_ROSTER.filter((c) => c.onWatch).map((c) => ({ ...c, morale: 3 }));
}

export function aggregateCrewBonuses(watchCrew) {
  let slingBonus = 0;
  let drillMult = 1.0;
  let umbraReduction = 0;
  let o2Reduction = 0;
  for (const c of watchCrew) {
    slingBonus += c.slingBonus;
    drillMult += c.drillMult;
    umbraReduction += c.umbraReduction;
    o2Reduction += c.o2Reduction;
  }
  return {
    slingBonus,
    drillMult,
    umbraReduction: Math.min(0.45, umbraReduction),
    o2Reduction: Math.min(0.4, o2Reduction),
  };
}
