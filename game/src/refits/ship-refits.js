/**
 * 16 Purchasable Ship Refits across sail optics, umbra reactors, rover capacitors, and hold rigs.
 */

import { REFIT_CATALOG } from '../data/refit-catalog.js';

export const SHIP_REFITS = REFIT_CATALOG;

export function createRefitInventory() {
  return SHIP_REFITS.map((r) => ({ ...r }));
}

export function aggregateRefitBonuses(refits) {
  const out = {
    sailBonus: 0,
    roverCapBonus: 0,
    drillBonus: 0,
    massReduction: 0,
    flareShield: false,
    slingBonus: 0,
    umbraReduction: 0,
    holdBonus: 0,
    scanRangeBonus: 0,
  };
  for (const r of refits) {
    if (!r.installed) continue;
    out.sailBonus += r.sailBonus || 0;
    out.roverCapBonus += r.roverCapBonus || 0;
    out.drillBonus += r.drillBonus || 0;
    out.massReduction += r.massReduction || 0;
    out.flareShield = out.flareShield || Boolean(r.flareShield);
    out.slingBonus += r.slingBonus || 0;
    out.umbraReduction += r.umbraReduction || 0;
    out.holdBonus += r.holdBonus || 0;
    out.scanRangeBonus += r.scanRangeBonus || 0;
  }
  return out;
}

export function purchaseRefit(state, refitId) {
  const item = state.refits.find((r) => r.id === refitId);
  if (!item) return { ok: false, message: 'Unknown refit' };
  if (item.installed) return { ok: false, message: `${item.name} already installed` };
  if (state.bankedCodex < item.cost) {
    return { ok: false, message: `Need ${item.cost} Banked Codex (have ${state.bankedCodex})` };
  }
  state.bankedCodex -= item.cost;
  item.installed = true;
  if (item.holdBonus) state.holdCapacity += item.holdBonus;
  if (item.fuelTankBonus) state.maxFuel += item.fuelTankBonus;
  return { ok: true, item, message: `Installed ${item.name} (${item.desc})` };
}
