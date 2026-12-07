/**
 * Planetary surface biome sky palettes, terrain gradients, and hazard profiles.
 */

export const BIOME_PROFILES = {
  ice: {
    label: 'Cryo Ice Moon',
    sky: ['#081024', '#1B3B5F', '#417696'],
    ridge: '#1C3C5E',
    ground: ['#96E2F0', '#3E82A0', '#14304A'],
    hazard: 'Advancing Eclipse Shadow Wall',
  },
  volcanic: {
    label: 'Volcanic Basalt World',
    sky: ['#140B1A', '#4A2226', '#8C4B2C'],
    ridge: '#3C1B24',
    ground: ['#E8A878', '#8F462C', '#2E1115'],
    hazard: 'Thermal Basalt Vents',
  },
  verdant: {
    label: 'Emerald Kelp Moonlet',
    sky: ['#06161C', '#103B3D', '#226A5F'],
    ridge: '#0F2E2F',
    ground: ['#6EE7B7', '#0F766E', '#06302B'],
    hazard: 'Spore Gale Front',
  },
  amber: {
    label: 'Amber Dune Moon',
    sky: ['#140E1A', '#462C22', '#8F592E'],
    ridge: '#3D241C',
    ground: ['#FDE68A', '#B45309', '#451A03'],
    hazard: 'Solar Dust Squall',
  },
};

export function getBiomeProfile(biomeKey) {
  return BIOME_PROFILES[biomeKey] || BIOME_PROFILES.ice;
}
