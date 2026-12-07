/**
 * Procedural star-system builder producing handcrafted planetary places per system & ring.
 * Each system contains a primary storm giant with shadow cone + gravity well, scannable moons,
 * charted volcanic worlds, unscanned bonus moonlets, and outer-ring relay gates.
 */

import { createSolarisReachBodies } from './solaris-sector.js';

export function buildSystemBodies(system, seed = 1) {
  if (system.id === 'sys-12' || system.name === 'SOLARIS REACH') {
    return createSolarisReachBodies(system.ring);
  }

  // Deterministic generation for all other 27 star systems across Rings 1-6
  let s = (system.index + 1) * 7919 + seed * 101;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  const ringMult = system.ring;
  const giantY = 285 + Math.round(rnd() * 110);
  const moonY = 485 + Math.round((rnd() - 0.5) * 90);
  return [
    {
      id: `${system.id}-inner`,
      name: `${system.name.split(' ')[0]} I`,
      subtitle: 'BASALT WORLD',
      biome: 'volcanic',
      x: 195 + Math.round(rnd() * 60),
      y: 220 + Math.round(rnd() * 90),
      radius: 28,
      ring: system.ring,
      scanned: false,
      charted: false,
      landable: true,
      castsShadow: false,
      palette: ['#FDE68A', '#D97706', '#451A03'],
      anomaly: 'Thermal Fissure + Solar Coral',
      seamName: 'Solar Coral Seam',
      relicValue: 180 * ringMult,
      relicMass: 0.7,
    },
    {
      id: `${system.id}-giant`,
      name: `${system.name.split(' ')[0]} PRIME`,
      shortName: system.name.split(' ')[0],
      subtitle: 'GRAVITY WELL',
      biome: 'gas-giant',
      x: 720 + Math.round((rnd() - 0.5) * 60),
      y: giantY,
      radius: 104,
      ring: system.ring,
      scanned: true,
      charted: false,
      landable: false,
      castsShadow: true,
      hasRing: true,
      gravityStrength: 34 + ringMult * 2,
      wellRadius: 230,
      slingshotBaseDv: 145 + ringMult * 14,
      palette: ['#FEF3C7', '#E08E45', '#2563EB', '#1E1B4B', '#050814'],
      anomaly: 'Ringed Giant · Slingshot Well',
      relicValue: 0,
      relicMass: 0,
    },
    {
      id: `${system.id}-moon`,
      name: `${system.name.split(' ')[0]} IV`,
      subtitle: ringMult >= 4 ? 'ICE MOON' : 'DUNE MOON',
      biome: ringMult >= 4 ? 'ice' : 'amber',
      x: 1035 + Math.round((rnd() - 0.5) * 50),
      y: moonY,
      radius: 38,
      ring: system.ring,
      scanned: false,
      charted: false,
      landable: true,
      castsShadow: false,
      palette: ringMult >= 4 ? ['#ECFFFF', '#59C7D4', '#0E2842'] : ['#FEF08A', '#EA580C', '#431407'],
      anomaly: 'DEEP RELIC SEAM · ROVER READY',
      seamName: `${system.name.split(' ')[0]} Core Seam`,
      relicValue: 220 * ringMult,
      relicMass: 0.85,
      eclipseEta: 16,
    },
    {
      id: `${system.id}-gate`,
      name: system.ring < 6 ? `RING ${system.ring + 1} GATE` : 'HOME RELAY',
      subtitle: system.ring < 6 ? `RING ${system.ring + 1} ×${system.ring + 1}` : 'ANCHOR HOME',
      biome: 'gate',
      x: 1132,
      y: 152,
      radius: 26,
      ring: Math.min(6, system.ring + 1),
      scanned: true,
      charted: false,
      landable: false,
      isGate: true,
      castsShadow: false,
      palette: ['#FFFFFF', '#9333EA', '#4DE2D1'],
      anomaly: 'Inter-system Helios Jump Gate',
      relicValue: 0,
      relicMass: 0,
    },
  ];
}
