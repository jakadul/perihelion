/**
 * Renders the Golden-Winged Solar Cutter, curved drift wake, active radar scan waves,
 * sunlit slingshot vs direct-umbra route previews, and Rival Cutter VESPID.
 */

import { drawSolarCutter, drawRivalCutter } from './cutter-sprite.js';

export function renderRoutesAndPulses(g, state) {
  const ship = state.ship;

  // Curved Newtonian drift wake behind player ship
  if (ship.wake.length > 1) {
    g.save();
    const first = ship.wake[0];
    const wakeGrad = g.createLinearGradient(first.x, first.y, ship.x, ship.y);
    wakeGrad.addColorStop(0, 'rgba(77, 226, 209, 0)');
    wakeGrad.addColorStop(0.5, 'rgba(77, 226, 209, 0.35)');
    wakeGrad.addColorStop(1, 'rgba(255, 232, 171, 0.85)');
    g.strokeStyle = wakeGrad;
    g.lineWidth = 4;
    g.beginPath();
    ship.wake.forEach((pt, idx) => (idx === 0 ? g.moveTo(pt.x, pt.y) : g.lineTo(pt.x, pt.y)));
    g.lineTo(ship.x, ship.y);
    g.stroke();
    g.restore();
  }

  // Active expanding radar scan rings
  for (const pulse of state.scanPulses) {
    const alpha = Math.max(0.08, 0.42 * (1 - pulse.radius / pulse.maxRadius));
    g.save();
    g.strokeStyle = `rgba(77, 226, 209, ${alpha.toFixed(2)})`;
    g.lineWidth = 2.4;
    g.beginPath();
    g.arc(pulse.x, pulse.y, pulse.radius, -0.85, 0.95);
    g.stroke();
    g.restore();
  }

  // Ambient subtle scan echo arc if a live target is locked
  if (state.scanPulses.length === 0 && state.routePlan) {
    g.save();
    g.strokeStyle = 'rgba(77, 226, 209, 0.34)';
    g.lineWidth = 2.2;
    g.beginPath();
    g.arc(ship.x, ship.y, 148, -0.8, 0.9);
    g.stroke();
    g.strokeStyle = 'rgba(77, 226, 209, 0.16)';
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(ship.x, ship.y, 235, -0.55, 0.65);
    g.stroke();
    g.restore();
  }

  // Route trajectories: Direct (coral dashed through umbra) vs Sunlit Slingshot (emerald curve + auto-sized pill)
  if (state.routePlan) {
    const c = state.routePlan.curve;
    g.save();
    g.strokeStyle = 'rgba(242, 92, 77, 0.85)';
    g.lineWidth = 2.8;
    g.setLineDash([8, 6]);
    g.beginPath();
    g.moveTo(c.x0, c.y0);
    g.quadraticCurveTo((c.x0 + c.x1) * 0.54, (c.y0 + c.y1) * 0.48, c.x1, c.y1 - 8);
    g.stroke();
    g.restore();

    g.save();
    g.strokeStyle = 'rgba(52, 211, 153, 0.24)';
    g.lineWidth = 14;
    g.beginPath();
    g.moveTo(c.x0, c.y0);
    g.bezierCurveTo(c.cp1x, c.cp1y, c.cp2x, c.cp2y, c.x1, c.y1);
    g.stroke();

    g.strokeStyle = '#34D399';
    g.lineWidth = 4.5;
    g.beginPath();
    g.moveTo(c.x0, c.y0);
    g.bezierCurveTo(c.cp1x, c.cp1y, c.cp2x, c.cp2y, c.x1, c.y1);
    g.stroke();

    const pillTxt = state.routePlan.pillLabel;
    g.font = '900 14.5px Inter, system-ui, sans-serif';
    const pw = g.measureText(pillTxt).width + 26;
    const pillX = Math.max(330, Math.min(720, (c.cp1x + c.cp2x) * 0.5 - pw * 0.48));
    const pillY = Math.min(596, Math.max(c.cp1y, c.cp2y) - 34);
    state.routePlan.pillRect = { x: pillX, y: pillY, w: pw, h: 34 };

    g.shadowColor = 'rgba(52, 211, 153, 0.35)';
    g.shadowBlur = 14;
    g.fillStyle = 'rgba(7, 22, 32, 0.92)';
    g.strokeStyle = '#34D399';
    g.lineWidth = 2.2;
    g.beginPath();
    g.roundRect(pillX, pillY, pw, 34, 8);
    g.fill();
    g.stroke();
    g.shadowBlur = 0;
    g.fillStyle = '#5EEAD4';
    g.fillText(pillTxt, pillX + 13, pillY + 22);
    g.restore();
  }

  // Unlocked Relay Key beacon link connecting Cyrene IV to Ring-6 Aphelion Gate
  const gate = state.bodies.find((b) => b.isGate);
  const sel = state.bodies.find((b) => b.id === state.selectedBodyId && b.landable);
  if (gate && sel && state.cargo.some((c) => c.name === 'Relay Key')) {
    g.save();
    g.strokeStyle = 'rgba(192, 132, 252, 0.52)';
    g.lineWidth = 2.2;
    g.setLineDash([5, 6]);
    g.beginPath();
    g.moveTo(sel.x + 22, sel.y - sel.radius - 6);
    g.quadraticCurveTo(1165, 340, gate.x, gate.y + 34);
    g.stroke();
    g.restore();
  }
}

export function renderShips(g, state) {
  if (state.rival) {
    drawRivalCutter(g, state.rival);
  }
  drawSolarCutter(g, state.ship, state.cargo.length);

  for (const deb of state.debris) {
    g.save();
    g.fillStyle = `rgba(244, 185, 66, ${Math.max(0, deb.life).toFixed(2)})`;
    g.beginPath();
    g.arc(deb.x, deb.y, 4.5, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
}
