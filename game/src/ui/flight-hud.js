/**
 * Synchronizes the Flight DOM cockpit HUD: top telemetry rail, Light Line return-burn math,
 * Rival Vespid radio hail card, and sleek 3-column bottom instrument console.
 */

import { computeReturnTelemetry, previewDropHeaviest } from '../physics/return-line.js';
import { totalCargoMass } from '../trade/cargo-mass.js';
import { getCurrentSystem } from '../engine/game-state.js';
import { evaluateFlareEffect } from '../solar/coronal-flare.js';

export function updateFlightHud(dom, state) {
  const sys = getCurrentSystem(state);
  const cargoTons = totalCargoMass(state.cargo);
  const ret = computeReturnTelemetry({
    fuel: state.fuel,
    ring: sys.ring,
    cargoMassTons: cargoTons,
    massPenaltyReduction: state.refitBonuses.massReduction,
    umbraFuelReduction: state.crewBonuses.umbraReduction + state.refitBonuses.umbraReduction,
  });
  const dropPreview = previewDropHeaviest({
    fuel: state.fuel,
    ring: sys.ring,
    cargo: state.cargo,
    massPenaltyReduction: state.refitBonuses.massReduction,
    umbraFuelReduction: state.crewBonuses.umbraReduction + state.refitBonuses.umbraReduction,
  });

  const sysPos = sys.index + 1;
  dom.brandSub.textContent = `${sys.name} · SYS ${sysPos}/${state.atlas.systems.length} · RING ${sys.ring} (×${sys.ring})`;
  dom.fuelVal.textContent = `${ret.fuel} t`;
  dom.homeVal.textContent = `${ret.homeCost} t`;

  if (ret.isShort) {
    dom.shortPill.textContent = `SHORT ${ret.shortBy} t`;
    dom.shortPill.classList.remove('safe');
  } else {
    dom.shortPill.textContent = `+${ret.spare} t SAFE`;
    dom.shortPill.classList.add('safe');
  }

  if (dropPreview) {
    const safeTag = dropPreview.becomesSafe ? `${dropPreview.afterHomeCost} t SAFE` : `${dropPreview.afterHomeCost} t`;
    dom.dropBtn.textContent = `[X] DROP -${dropPreview.item.mass} t → ${safeTag}`;
    dom.dropBtn.style.display = 'inline-block';
  } else {
    dom.dropBtn.style.display = 'none';
  }

  dom.dayVal.textContent = `${Math.round(state.day)}/40`;
  if (dom.airVal) dom.airVal.textContent = `${Math.round(state.survival.oxygenDays)} d`;
  if (dom.hullVal) dom.hullVal.textContent = `${Math.round(state.survival.hullPct)}%`;
  dom.holdKey.textContent = `HOLD (${cargoTons.toFixed(1)} t)`;
  dom.holdVal.textContent = `${state.cargo.length}/${state.holdCapacity}`;
  dom.sailVal.textContent = state.ship.inShadow ? 'COLD 0%' : state.ship.sailLabel;
  dom.sailVal.className = state.ship.inShadow ? 'v coral' : 'v em';
  dom.codexVal.textContent = state.bankedCodex.toLocaleString('en-US');

  // Rival Vespid radio hail card
  const rv = state.rival;
  if (rv && rv.hailActive) {
    dom.hailCard.classList.remove('hidden');
    dom.hailTitle.textContent = `RIVAL VESPID HAILS · RACE ${rv.playerWins}/10 vs ${rv.rivalWins}/10`;
    dom.hailSub.textContent = `"Trade ${rv.hailRequestRelic} for +${rv.hailOfferFuel} t fuel, or we claim ${rv.hailTargetName} first."`;
    dom.hailTradeBtn.textContent = `[T] TRADE +${rv.hailOfferFuel} t FUEL`;
  } else {
    dom.hailCard.classList.add('hidden');
  }

  // Bottom Console Col 1: Course & Crew Watch
  const rp = state.routePlan;
  if (rp) {
    dom.courseTitle.textContent = `COURSE & CREW WATCH · ${rp.targetName} (×${sys.ring})`;
    dom.courseLine.innerHTML = `<span class="g">SLINGSHOT:</span> <b>${rp.slingFuel} t · ${rp.slingDays} d</b> (+${rp.freeDv} m/s FREE) &nbsp;|&nbsp; <span class="r">UMBRA:</span> <b>${rp.directFuel} t · ${rp.directDays} d</b>`;
  } else {
    dom.courseTitle.textContent = `COURSE & CREW WATCH · ${sys.name}`;
    dom.courseLine.innerHTML = `<span class="g">WASD</span> Sail &amp; Burn · <span class="c">[Space]</span> Scan · <b>[E]</b> Rover · <b>[M]</b> Atlas · <b>[H]</b> Home`;
  }
  dom.crewLine.textContent = state.crew.map((c) => `${c.name} (${c.role} ${c.bonusText})`).join(' · ');

  // Bottom Console Col 2: Radar Scan Answer
  const sel = state.bodies.find((b) => b.id === state.selectedBodyId) || state.bodies[0];
  const flareEval = evaluateFlareEffect(state.flare, state.sunX, state.sunY, state.ship.x, state.ship.y, state.refitBonuses.flareShield);
  if (sel) {
    dom.scanTitle.textContent = `RADAR SCAN ANSWER · ${sel.name} (${sel.subtitle})`;
    const yieldVal = Math.round((sel.relicValue || 360) * state.crewBonuses.drillMult);
    const eclipseTxt = sel.eclipseEta ? `Eclipse sweep ${sel.eclipseEta} s` : 'No eclipse threat';
    dom.scanBody.innerHTML = `<span class="c">${sel.anomaly}</span> · Yield <b>+${yieldVal} (NEW ×2)</b> · Mass <b>+${sel.relicMass} t</b><br>Rover deploy <b>[E]</b> ready · <span class="r">${eclipseTxt}</span> · ${flareEval.status}`;
  }

  // Bottom Console Col 3: Ship Log
  const unbanked = state.cargo.reduce((acc, c) => acc + c.value, 0);
  dom.logTitle.textContent = `SHIP LOG · ${state.codexDiscovered.size}/${state.codexCatalog.length} FINDS · ${state.atlas.systems.length} SYSTEMS · ${state.atlas.totalWorlds} WORLDS`;
  dom.logRow1.innerHTML = `<span>1. Solar Coral (R3) · 2. Amber Core (Khor)</span><b>+${420 + 380}</b>`;
  const r3 = state.discoveriesLog.find((d) => d.unlockText) || state.discoveriesLog[0];
  if (r3) {
    dom.logRow2.innerHTML = `<span>3. ${r3.name} → <span class="tag">${r3.unlockText || `Aboard (${unbanked.toLocaleString()} unbanked)`}</span></span><b>+${r3.value}</b>`;
  }

  // Optional live toast banner
  if (state.toastTimer > 0 && state.toast) {
    dom.toastEl.textContent = state.toast;
    dom.toastEl.classList.remove('hidden');
  } else {
    dom.toastEl.classList.add('hidden');
  }
}
