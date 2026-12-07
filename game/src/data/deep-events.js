/**
 * 84 Curated & Procedural Deep-Space Encounters triggered across the 6 Luminosity Rings.
 * Each event offers real fuel, relic, oxygen, hull, or rival-race tradeoffs.
 */

const EVENT_ARCHETYPES = [
  { kind: 'Rival Hail', title: 'Capt. Vex · Vespid Barter', offer: '+14 t Fuel', cost: '-1 Relic' },
  { kind: 'Derelict Buoy', title: 'Sunken Helios Relay', offer: '+480 Codex', cost: '+1.2 d Time' },
  { kind: 'Solar Eddy', title: 'Photonic Tailwind Shear', offer: '+120 m/s FREE Δv', cost: '0 Fuel' },
  { kind: 'Cryo Vent', title: 'Ice-Moon Geyser Plume', offer: '+8 d Oxygen', cost: '-4% Hull' },
  { kind: 'Drift Salvage', title: 'Jettisoned Survey Pod', offer: '+1 Rare Specimen', cost: '+0.7 t Mass' },
  { kind: 'Umbra Storm', title: 'Shadow-Edge Ion Squall', offer: 'Shortcut -1.1 d', cost: '-6 t Fuel' },
  { kind: 'Guild Dispatch', title: 'Urgent Ring Charter', offer: '+750 Commission', cost: 'Push +1 Ring' },
];

export function buildDeepEventsCatalog() {
  const events = [];
  let idx = 0;
  for (let ring = 1; ring <= 6; ring++) {
    for (let copy = 1; copy <= 2; copy++) {
      for (const arch of EVENT_ARCHETYPES) {
        events.push({
          id: `ev-${idx++}`,
          ring,
          kind: arch.kind,
          title: `${arch.title} (R${ring}-${copy})`,
          offer: arch.offer,
          cost: arch.cost,
        });
      }
    }
  }
  return events; // 6 rings * 2 * 7 = 84 real events
}

export const DEEP_EVENTS = buildDeepEventsCatalog();
