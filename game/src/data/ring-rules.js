/**
 * Luminosity Ring rules: solar flux falloff, Light Line threshold, and depth payout multipliers.
 */

export const LIGHT_LINE_RING = 4;

export const RING_RULES = [
  { ring: 1, name: 'Inner Corona', flux: 1.0, multiplier: 1, baseReturnFuel: 6, radius: 46 },
  { ring: 2, name: 'Ember Belt', flux: 0.94, multiplier: 2, baseReturnFuel: 10, radius: 92 },
  { ring: 3, name: 'Amber Reach', flux: 0.84, multiplier: 3, baseReturnFuel: 13, radius: 138 },
  { ring: 4, name: 'Outer Verge (Light Line)', flux: 0.68, multiplier: 4, baseReturnFuel: 15, radius: 184 },
  { ring: 5, name: 'Twilight Halo', flux: 0.34, multiplier: 5, baseReturnFuel: 22, radius: 232 },
  { ring: 6, name: 'Aphelion Abyss', flux: 0.0, multiplier: 6, baseReturnFuel: 30, radius: 280 },
];

export function getRingRule(ring) {
  const idx = Math.max(0, Math.min(RING_RULES.length - 1, ring - 1));
  return RING_RULES[idx];
}
