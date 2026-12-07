/**
 * Expedition ranking grade thresholds and reward refit unlocks.
 */

export const VOYAGE_GRADES = [
  { grade: 'S', minCodex: 8500, unlock: 'Solar Mirror (+35% sail)' },
  { grade: 'A', minCodex: 6200, unlock: 'Ion Reserve Tank (+12 t)' },
  { grade: 'B', minCodex: 4000, unlock: 'Carbon Cargo Bays (+2 hold)' },
  { grade: 'C', minCodex: 0, unlock: 'Umbra Thermal Coil (-15% burn)' },
];

export function resolveVoyageGrade(bankedTotal, stranded) {
  if (stranded) return { grade: 'X', unlock: 'Emergency Tow Beacon' };
  for (const row of VOYAGE_GRADES) {
    if (bankedTotal >= row.minCodex) return row;
  }
  return VOYAGE_GRADES[VOYAGE_GRADES.length - 1];
}
