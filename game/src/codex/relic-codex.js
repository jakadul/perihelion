/**
 * 96-Relic Solar Codex & 12 Cosmic Wonders registry across 6 luminosity rings.
 * First-time discoveries pay 2x NEW bonus and unlock outer-ring gates & refits.
 */

import { RELIC_FAMILIES } from '../data/relic-families.js';
import { COSMIC_WONDERS } from '../data/wonders.js';

const FAMILIES = RELIC_FAMILIES;
export const WONDERS_CATALOG = COSMIC_WONDERS;

export function buildCodexCatalog() {
  const entries = [];
  let idx = 0;
  for (let ring = 1; ring <= 6; ring++) {
    for (let f = 0; f < FAMILIES.length; f++) {
      const fam = FAMILIES[f];
      for (let v = 1; v <= 4; v++) {
        entries.push({
          id: `cx-${idx++}`,
          ring,
          family: fam.key,
          style: ring >= 5 ? 'purp' : ring >= 3 ? 'cyan' : 'lit',
          badge: idx % 10 === 0 ? `W${Math.ceil(idx / 10)}` : `R${ring}`,
          name: `${fam.label} Mk-${v} (R${ring})`,
          value: fam.baseVal * ring,
          mass: fam.mass,
        });
      }
    }
  }
  return entries;
}

export function buildCodexMatrixTiles(catalog, discoveredSet, maxTiles = 24) {
  const tiles = [];
  const bucketSize = Math.max(1, Math.floor(catalog.length / maxTiles));
  const glyphs = ['✦', '◈', '❄', '◉'];
  for (let i = 0; i < maxTiles; i++) {
    const start = i * bucketSize;
    const slice = catalog.slice(start, start + bucketSize);
    const entry = slice[0] || catalog[i];
    const lit = slice.some((e) => discoveredSet.has(e.id));
    const gChar = glyphs[(entry.ring + i) % glyphs.length];
    tiles.push({
      id: entry.id,
      cls: lit ? entry.style : 'dim',
      label: lit ? `${gChar} ${entry.badge}` : '·',
      name: entry.name,
      ring: entry.ring,
    });
  }
  return tiles;
}
