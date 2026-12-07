/**
 * 16 Purchasable Ship Refit specifications across sails, capacitors, drills, and mass rigs.
 */

export const REFIT_CATALOG = [
  { id: 'spinnaker', name: 'Gilded Spinnaker', cost: 1100, desc: '+25% sunlit sail thrust', sailBonus: 0.25, installed: true },
  { id: 'shadow-cap', name: 'Shadow Capacitor', cost: 1200, desc: '+18 rover dark charge', roverCapBonus: 18, installed: true },
  { id: 'cryo-drill', name: 'Cryo Core Drill', cost: 1400, desc: '+30% surface seam yield', drillBonus: 0.30, installed: true },
  { id: 'light-rig', name: 'Lightweight Rig', cost: 1500, desc: '-20% cargo mass burn', massReduction: 0.20, installed: true },
  { id: 'flare-shield', name: 'Flare Shield', cost: 1650, desc: 'Blocks coronal flare heat', flareShield: true, installed: true },
  { id: 'horizon-sensor', name: 'Horizon Sensor', cost: 1800, desc: '+15% slingshot window', slingBonus: 0.15, installed: true },
  { id: 'solar-mirror', name: 'Solar Mirror Array', cost: 2400, desc: '+35% outer-ring sail', sailBonus: 0.35, installed: false },
  { id: 'ion-reserve', name: 'Ion Reserve Tank', cost: 2100, desc: '+12 t max fuel tank', fuelTankBonus: 12, installed: false },
  { id: 'deep-hold', name: 'Carbon Cargo Bays', cost: 1950, desc: '+2 relic hold slots', holdBonus: 2, installed: false },
  { id: 'umbra-coil', name: 'Umbra Thermal Coil', cost: 2200, desc: '-15% shadow burn cost', umbraReduction: 0.15, installed: false },
  { id: 'rover-jet', name: 'Rover Jump Jets', cost: 1600, desc: '-30% rover hop drain', roverHopSave: 0.3, installed: false },
  { id: 'pulse-array', name: 'Wideband Pulse Array', cost: 1750, desc: '+40% radar scan range', scanRangeBonus: 0.4, installed: false },
  { id: 'eclipse-cell', name: 'Eclipse Supercell', cost: 2300, desc: '-35% eclipse rover drain', eclipseSave: 0.35, installed: false },
  { id: 'gravity-vane', name: 'Gravity Vane Fins', cost: 2600, desc: '+20% black-hole Δv', slingBonus: 0.2, installed: false },
  { id: 'o2-recycler', name: 'Algae O2 Recycler', cost: 1850, desc: '+15 days expedition air', o2Bonus: 15, installed: false },
  { id: 'beacon-key', name: 'Aphelion Key Relay', cost: 2900, desc: 'Unlocks all Ring-6 gates', unlockAllR6: true, installed: false },
];
