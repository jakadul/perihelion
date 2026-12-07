/**
 * Synchronizes the Voyage Complete S-Rank Expedition Ledger & Visual Relic Codex Matrix.
 */

import { evaluateVoyageLedger } from '../engine/voyage-ledger.js';
import { buildCodexMatrixTiles } from '../codex/relic-codex.js';

export function updateVoyageHud(dom, state) {
  const ledger = state.voyageLedger || evaluateVoyageLedger(state, false);
  state.voyageLedger = ledger;

  dom.voyageTitle.textContent = ledger.stranded ? 'STRANDED IN DEEP SPACE' : 'VOYAGE COMPLETE';
  dom.voyageSub.textContent = ledger.stranded
    ? `DAY ${ledger.day} / ${ledger.maxDays} · OUT OF FUEL · EMERGENCY BEACON LIT`
    : `DAY ${ledger.day}/${ledger.maxDays} · HOME SAFE (${ledger.fuelLeft} t FUEL · ${ledger.oxygenLeft} d AIR · ${ledger.hullLeft}% HULL) · ${ledger.clearedCommissions}/${ledger.totalCommissions} COMMISSIONS`;
  dom.voyageGrade.textContent = ledger.grade;

  dom.vsBanked.textContent = ledger.bankedCodex.toLocaleString('en-US');
  dom.vsSling.textContent = `+${ledger.slingshotFreeDv}`;
  dom.vsSystems.textContent = `${ledger.chartedSystems} / ${ledger.totalSystems}`;
  dom.vsRival.textContent = `${ledger.rivalPlayerWins} vs ${ledger.rivalWins}`;

  if (dom.medalsTitle && dom.medalsRow) {
    dom.medalsTitle.textContent = `${ledger.earnedMedalsCount}/${ledger.totalMedals} FEATS`;
    dom.medalsRow.innerHTML = (ledger.medals || [])
      .map((m) => `<div class="medal-pill"><b>★ ${m.title}</b><span>${m.detail}</span></div>`)
      .join('');
  }

  dom.cxTitle.textContent = `SOLAR CODEX ARCHIVE · ${ledger.codexCount}/${ledger.codexTotal} RELICS · ${state.atlas.totalWorlds} WORLDS · ${state.atlas.totalBodies} BODIES · 84 EVENTS · 20 REFITS`;
  if (dom.cxGrid.dataset.count !== String(ledger.codexCount)) {
    dom.cxGrid.dataset.count = String(ledger.codexCount);
    dom.cxGrid.innerHTML = '';
    const tiles = buildCodexMatrixTiles(state.codexCatalog, state.codexDiscovered, 24);
    for (const t of tiles) {
      const d = document.createElement('div');
      d.className = `tile ${t.cls}`;
      d.textContent = t.label;
      d.title = t.name;
      dom.cxGrid.appendChild(d);
    }
  }

  ledger.highlights.forEach((h, i) => {
    const card = dom.highlightCards[i];
    if (!card) return;
    card.querySelector('.tag').textContent = h.tag;
    card.querySelector('b').textContent = h.title;
    card.querySelector('.pts').textContent = h.pts;
    card.querySelector('p').textContent = h.desc;
  });

  const crewNames = state.crew.map((c) => c.name[0] + c.name.slice(1).toLowerCase()).join(', ');
  const raceResult = ledger.rivalPlayerWins >= ledger.rivalWins ? 'OUTRAN VESPID' : 'TRAILED VESPID';
  dom.voyageFootNote.innerHTML = `<b>${raceResult} (${ledger.rivalPlayerWins}–${ledger.rivalWins})</b> · Crew: ${crewNames} · Unlocked: <b>${ledger.unlockedRefitName}</b>`;
  dom.voyageNextBtn.textContent = `ENTER ▶ EXPEDITION ${state.expedition + 1}`;
}
