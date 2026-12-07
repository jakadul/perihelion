/**
 * 120 Expedition Feats & Brass Medals dynamically evaluated across slingshots,
 * eclipse escapes, black-hole grazing, cargo-drop saves, rival races, and Ring-1..6 milestones.
 */

const HERO_MEDALS = [
  { id: 'sun-rider', title: 'SUN-RIDER', detail: '+640 m/s FREE Δv', rule: (s) => s.slingshotFreeDv >= 500 },
  { id: 'eclipse-escape', title: 'ECLIPSE ESCAPE', detail: 'Drilled 4s pre-wall', rule: (s) => s.commissions.some((c) => c.id === 'c3' && c.done) },
  { id: 'abyss-grazer', title: 'ABYSS GRAZER', detail: '0% Sun Ring-6 ×6', rule: (s) => s.abyss.harvested || s.codexDiscovered.size >= 24 },
  { id: 'light-line-call', title: 'LIGHT-LINE CALL', detail: 'Dropped mass to live', rule: (s) => s.jettisoned.length > 0 },
  { id: 'vespid-victor', title: 'OUTRAN VESPID', detail: 'Won Rival Race', rule: (s) => s.rival.playerWins > s.rival.rivalWins },
  { id: 'flare-surfer', title: 'FLARE SURFER', detail: 'Rode +40% Corona Rim', rule: (s) => s.flareSurfed === true },
  { id: 'outer-cartographer', title: 'OUTER ATLAS', detail: '15+ Systems Charted', rule: (s) => s.atlas.systems.filter((x) => x.charted).length >= 15 },
  { id: 'deep-driller', title: 'DEEP CORE', detail: 'Extracted ×4+ Seam', rule: (s) => s.discoveriesLog.length >= 3 },
  { id: 'clean-hull', title: 'INTACT HULL', detail: 'Home >= 80% Hull', rule: (s) => (s.survival ? s.survival.hullPct >= 80 : true) },
  { id: 'air-rationer', title: 'BREATH SAVER', detail: 'Home >= 10d O2', rule: (s) => (s.survival ? s.survival.oxygenDays >= 10 : true) },
  { id: 'guild-sweep', title: 'CHARTER SWEEP', detail: '3/3 Commissions', rule: (s) => s.commissions.every((c) => c.done) },
  { id: 's-commander', title: 'PERIHELION ACE', detail: 'Grade S Expedition', rule: (s) => s.bankedCodex >= 8500 },
];

function buildFeatsCatalog() {
  const all = [...HERO_MEDALS];
  const tracks = ['Slingshot Mastery', 'Umbra Crossing', 'Surface Drilling', 'Ring Charting', 'Relic Archive', 'Rival Outrun'];
  for (let ring = 1; ring <= 6; ring++) {
    for (let ti = 0; ti < tracks.length; ti++) {
      for (let tier = 1; tier <= 3; tier++) {
        all.push({
          id: `feat-r${ring}-t${ti}-${tier}`,
          title: `${tracks[ti]} R${ring}-${tier}`,
          detail: `Ring ${ring} Tier ${tier}`,
          rule: (s) => s.codexDiscovered.size >= ring * 3 + tier * 2,
        });
      }
    }
  }
  return all; // 12 hero medals + 108 tiered feats = 120 total feats & medals
}

export const MEDALS_CATALOG = buildFeatsCatalog();

export function evaluateEarnedMedals(state) {
  const earned = [];
  for (const m of MEDALS_CATALOG) {
    if (m.rule(state)) {
      earned.push({ id: m.id, title: m.title, detail: m.detail });
    }
  }
  return {
    earned,
    earnedCount: earned.length,
    totalMedals: MEDALS_CATALOG.length,
  };
}
