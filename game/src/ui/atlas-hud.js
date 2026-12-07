/**
 * Synchronizes the Split Observatory Atlas & Ring-6 Aphelion Abyss UI + interactive Ship Refits drawer.
 */

import { findSystemById, computeJumpQuote } from '../atlas/star-atlas.js';
import { totalCargoMass } from '../trade/cargo-mass.js';
import { getCurrentSystem } from '../engine/game-state.js';

export function updateAtlasHud(dom, state) {
  const target = findSystemById(state.atlas, state.atlasTargetSystemId);
  const current = getCurrentSystem(state);
  const abyss = state.abyss;
  const isAbyss = target.isSingularity;

  if (isAbyss) {
    dom.abyssKicker.textContent = `RING 6 · 0% SUNLIGHT · PAYS ×6`;
    dom.abyssTitle.textContent = abyss.name;
    dom.abyssMeta.textContent = `DAY ${Math.round(state.day)} / ${state.maxDays} · FUEL ${Math.round(state.fuel)} t · SAILS DEAD`;
    dom.opt1K.textContent = `[1] DIRECT BURN`;
    dom.opt1Val.textContent = `${abyss.directFuel} t · ${abyss.directDays} d`;
    const shortDirect = Math.max(0, abyss.directFuel - Math.round(state.fuel));
    dom.opt1Sub.textContent = shortDirect > 0 ? `STRANDED (SHORT ${shortDirect} t)` : `SAFE BURN (-${abyss.directFuel} t)`;

    const dv = Math.round(abyss.freeDv * (1 + state.crewBonuses.slingBonus));
    dom.opt2K.textContent = `[2] HORIZON SLING (BEST)`;
    dom.opt2Val.textContent = `${abyss.slingFuel} t · ${abyss.slingDays} d`;
    dom.opt2Sub.textContent = `+${dv} m/s FREE · +${abyss.coreValue.toLocaleString('en-US')} CORE`;
  } else {
    const q = computeJumpQuote(current, target, totalCargoMass(state.cargo), state.crewBonuses.umbraReduction);
    dom.abyssKicker.textContent = `RING ${target.ring} · PAYS ×${target.ring} · ${target.worldsCount} WORLDS`;
    dom.abyssTitle.textContent = target.name;
    dom.abyssMeta.textContent = `DAY ${Math.round(state.day)} / ${state.maxDays} · FUEL ${Math.round(state.fuel)} t · BANKED ${state.bankedCodex.toLocaleString('en-US')}`;
    dom.opt1K.textContent = `[1] JUMP TO ${target.name}`;
    dom.opt1Val.textContent = `${q.fuel} t · ${q.days} d`;
    dom.opt1Sub.textContent = state.fuel >= q.fuel ? `ARRIVE DAY ${Math.round(state.day + q.days)}` : `SHORT ${q.fuel - Math.round(state.fuel)} t`;

    dom.opt2K.textContent = `[2] RETURN TO FLIGHT [M]`;
    dom.opt2Val.textContent = `${current.name}`;
    dom.opt2Sub.textContent = `Keep charting Ring ${current.ring} or dock Home [H]`;
  }

  // Toggleable Refits Hangar Drawer
  if (state.showRefitsDrawer) {
    dom.refitsDrawer.classList.remove('hidden');
    if (dom.refitsList.childElementCount === 0 || dom.refitsList.dataset.ver !== String(state.bankedCodex)) {
      dom.refitsList.dataset.ver = String(state.bankedCodex);
      dom.refitsList.innerHTML = '';
      for (const r of state.refits.slice(0, 10)) {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = `refit-item ${r.installed ? 'installed' : ''}`;
        card.dataset.refitId = r.id;
        card.innerHTML = `<b>${r.name}</b><span>${r.desc}</span><em>${r.installed ? 'INSTALLED ✓' : `${r.cost} DATA`}</em>`;
        dom.refitsList.appendChild(card);
      }
    }
  } else {
    dom.refitsDrawer.classList.add('hidden');
  }
}
