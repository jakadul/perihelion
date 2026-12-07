/**
 * Voyage Complete Ledger & Expedition Grade calculator.
 * Banks onboard cargo at Home Port, evaluates S/A/B/C/STRANDED rank, summarizes landmark moments,
 * and unlocks next-expedition refits.
 */

import { resolveVoyageGrade } from '../data/voyage-grades.js';
import { evaluateEarnedMedals } from '../codex/medals-feats.js';

export function evaluateVoyageLedger(state, stranded = false) {
  const cargoTotal = state.cargo.reduce((s, c) => s + c.value, 0);
  const commissionBonus = state.commissions.filter((c) => c.done).reduce((s, c) => s + c.reward, 0);
  const bankedTotal = stranded ? state.bankedCodex : state.bankedCodex + cargoTotal + commissionBonus;
  const chartedSystems = state.atlas.systems.filter((s) => s.charted).length;
  const clearedCommissions = state.commissions.filter((c) => c.done).length;
  const gradeRow = resolveVoyageGrade(bankedTotal, stranded);
  const grade = gradeRow.grade;

  const costliest = state.jettisoned.length > 0
    ? {
        tag: 'COSTLIEST CALL',
        title: `Jettisoned ${state.jettisoned[0].name}`,
        pts: `-${state.jettisoned[0].value} / SAVED`,
        desc: `Dropped ${state.jettisoned[0].mass} t past Light Line for Home`,
      }
    : {
        tag: 'COSTLIEST CALL',
        title: 'Direct Umbra Cut',
        pts: '-14 FUEL / FAST',
        desc: 'Burned dark fuel to outrun Rival Vespid',
      };

  const medalsSummary = evaluateEarnedMedals({ ...state, bankedCodex: bankedTotal });

  return {
    stranded,
    grade,
    day: Math.min(state.maxDays, Math.round(state.day)),
    maxDays: state.maxDays,
    fuelLeft: Math.round(state.fuel),
    oxygenLeft: Math.round(state.survival ? state.survival.oxygenDays : 14),
    hullLeft: Math.round(state.survival ? state.survival.hullPct : 86),
    clearedCommissions,
    totalCommissions: state.commissions.length,
    bankedCodex: bankedTotal,
    slingshotFreeDv: state.slingshotFreeDv,
    chartedSystems,
    totalSystems: state.atlas.systems.length,
    rivalPlayerWins: state.rival.playerWins,
    rivalWins: state.rival.rivalWins,
    codexCount: state.codexDiscovered.size,
    codexTotal: state.codexCatalog.length,
    medals: medalsSummary.earned.slice(0, 3),
    earnedMedalsCount: medalsSummary.earnedCount,
    totalMedals: medalsSummary.totalMedals,
    unlockedRefitName: 'Solar Mirror (+35% sail)',
    highlights: [
      {
        tag: 'RING 6 · SINGULARITY',
        title: 'Aphelion Abyss Core',
        pts: '+2,100 DATA',
        desc: 'Slingshot dark well on zero sail thrust',
      },
      {
        tag: 'RING 4 · ROVER DRILL',
        title: 'Cyrene Iridium Seam',
        pts: '+540 DATA',
        desc: 'Drilled 4 s before eclipse shadow wall',
      },
      costliest,
    ],
  };
}
