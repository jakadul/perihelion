/**
 * 14 Specialist Crew Profiles recruited across expeditions (3 active on watch per run).
 */

export const CREW_PROFILES = [
  { id: 'sora', name: 'SORA', role: 'NAVIGATOR', action: 'PLOTTING SLING', bonusText: '+15% SLING Δv', slingBonus: 0.15, drillMult: 0, umbraReduction: 0, o2Reduction: 0, onWatch: true, color: '#D97706' },
  { id: 'kai', name: 'KAI', role: 'GEOLOGIST', action: 'ROVER ARMED', bonusText: '×1.5 DRILL DATA', slingBonus: 0, drillMult: 0.5, umbraReduction: 0, o2Reduction: 0, onWatch: true, color: '#0D9488' },
  { id: 'mira', name: 'MIRA', role: 'SOLAR MEDIC', action: 'RATIONING AIR', bonusText: '-18% UMBRA · -10% AIR', slingBonus: 0, drillMult: 0, umbraReduction: 0.18, o2Reduction: 0.10, onWatch: true, color: '#7C3AED' },
  { id: 'orion', name: 'ORION', role: 'ASTROGATOR', action: 'CHARTING', bonusText: '+1 JUMP RING', slingBonus: 0.08, drillMult: 0, umbraReduction: 0.05, o2Reduction: 0, onWatch: false, color: '#2563EB' },
  { id: 'tala', name: 'TALA', role: 'CRYO TECH', action: 'STANDBY', bonusText: '+12 ROVER CHARGE', slingBonus: 0, drillMult: 0.25, umbraReduction: 0, o2Reduction: 0, onWatch: false, color: '#0891B2' },
  { id: 'veks', name: 'VEKS', role: 'QUARTERMASTER', action: 'STANDBY', bonusText: '+2 HOLD SLOTS', slingBonus: 0, drillMult: 0, umbraReduction: 0, o2Reduction: 0.05, onWatch: false, color: '#B45309' },
  { id: 'nora', name: 'NORA', role: 'FLARE PILOT', action: 'STANDBY', bonusText: '+20% FLARE SURGE', slingBonus: 0.12, drillMult: 0, umbraReduction: 0, o2Reduction: 0, onWatch: false, color: '#EA580C' },
  { id: 'dax', name: 'DAX', role: 'DRILLER', action: 'STANDBY', bonusText: '-20% DRILL DRAIN', slingBonus: 0, drillMult: 0.35, umbraReduction: 0, o2Reduction: 0, onWatch: false, color: '#059669' },
  { id: 'lyra', name: 'LYRA', role: 'ARCHIVIST', action: 'STANDBY', bonusText: '+15% CODEX PAY', slingBonus: 0, drillMult: 0.2, umbraReduction: 0, o2Reduction: 0, onWatch: false, color: '#4F46E5' },
  { id: 'kest', name: 'KEST', role: 'BROKER', action: 'STANDBY', bonusText: '+4 t TRADE FUEL', slingBonus: 0, drillMult: 0, umbraReduction: 0.08, o2Reduction: 0, onWatch: false, color: '#CA8A04' },
  { id: 'sable', name: 'SABLE', role: 'HORIZON GUIDE', action: 'STANDBY', bonusText: '+18% ABYSS SLING', slingBonus: 0.18, drillMult: 0, umbraReduction: 0, o2Reduction: 0, onWatch: false, color: '#9333EA' },
  { id: 'ren', name: 'REN', role: 'MEDIC', action: 'STANDBY', bonusText: '-15% AIR USE', slingBonus: 0, drillMult: 0, umbraReduction: 0, o2Reduction: 0.15, onWatch: false, color: '#16A34A' },
  { id: 'juno', name: 'JUNO', role: 'OPTICS ENG', action: 'STANDBY', bonusText: '+18% SAIL FLUX', slingBonus: 0.08, drillMult: 0, umbraReduction: 0.06, o2Reduction: 0, onWatch: false, color: '#D97706' },
  { id: 'corvo', name: 'CORVO', role: 'SALVAGER', action: 'STANDBY', bonusText: '-12% DROP LOSS', slingBonus: 0, drillMult: 0.15, umbraReduction: 0.05, o2Reduction: 0, onWatch: false, color: '#DC2626' },
];
