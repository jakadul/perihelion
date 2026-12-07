/**
 * 18 Expedition Feats & Brass Medals dynamically awarded for skillful solar-sail physics,
 * eclipse escapes, black-hole horizon grazing, cargo-drop saves, and rival victories.
 */

export const MEDALS_CATALOG = [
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
  { id: 'zero-trade', title: 'RELIC KEEPER', detail: 'Refused Vespid Barter', rule: (s) => s.tradesCompleted === 0 },
  { id: 'broker-deal', title: 'FUEL BROKER', detail: 'Closed Rival Trade', rule: (s) => s.tradesCompleted > 0 },
  { id: 'ring-five', title: 'TWILIGHT GATE', detail: 'Reached Ring 5 ×5', rule: (s) => s.atlas.systems.some((x) => x.ring >= 5 && x.charted) },
  { id: 'refit-master', title: 'RIGGED CUTTER', detail: '6+ Refits Fitted', rule: (s) => s.refits.filter((r) => r.installed).length >= 6 },
  { id: 'codex-quarter', title: 'ARCHIVIST', detail: '24+ Relics Logged', rule: (s) => s.codexDiscovered.size >= 24 },
  { id: 'wonder-finder', title: 'WONDER SEEKER', detail: '4+ Wonders Found', rule: (s) => s.codexDiscovered.size >= 18 },
  { id: 's-commander', title: 'PERIHELION ACE', detail: 'Grade S Expedition', rule: (s) => s.bankedCodex >= 8500 },
];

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
