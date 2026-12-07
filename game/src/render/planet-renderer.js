/**
 * Renders celestial bodies, geometric planet umbra shadow cones, gravity well astrolabe rings,
 * storm giant atmospheric bands, scan brackets, and outer-ring relay gates.
 */

import { computeUmbraCone } from '../solar/umbra-shadow.js';

export function renderUmbraShadows(g, state) {
  for (const body of state.bodies) {
    if (!body.castsShadow) continue;
    const cone = computeUmbraCone(state.sunX, state.sunY, body);
    const sh = g.createLinearGradient(cone.originX, cone.originY, 1280, cone.originY - 24);
    sh.addColorStop(0, 'rgba(2, 4, 12, 0.94)');
    sh.addColorStop(1, 'rgba(2, 4, 12, 0.66)');

    g.save();
    g.fillStyle = sh;
    g.beginPath();
    g.moveTo(cone.t1x, cone.t1y);
    g.lineTo(cone.e1x, cone.e1y);
    g.lineTo(cone.e2x, cone.e2y);
    g.lineTo(cone.t2x, cone.t2y);
    g.closePath();
    g.fill();

    g.strokeStyle = 'rgba(242, 92, 77, 0.62)';
    g.lineWidth = 2.2;
    g.setLineDash([6, 6]);
    g.beginPath();
    g.moveTo(cone.t1x, cone.t1y);
    g.lineTo(Math.min(1275, cone.e1x), cone.t1y + cone.uy * 520 + cone.py * 12);
    g.moveTo(cone.t2x, cone.t2y);
    g.lineTo(Math.min(1275, cone.e2x), cone.t2y + cone.uy * 520 - cone.py * 12);
    g.stroke();
    g.setLineDash([]);

    const labelX = Math.min(930, body.x + body.radius + 82);
    g.fillStyle = '#FF9C91';
    g.font = '900 14.5px Inter, system-ui, sans-serif';
    g.fillText('UMBRA SHADOW · SAILS COLD', labelX, body.y - 12);
    g.fillStyle = '#CFD9F2';
    g.font = '700 13px Inter, system-ui, sans-serif';
    const cutFuel = state.routePlan ? state.routePlan.directFuel : 22;
    g.fillText(`Direct cut burns ${cutFuel} t fuel`, labelX, body.y + 8);
    g.restore();
  }
}

export function renderCelestialBodies(g, state) {
  for (const body of state.bodies) {
    if (body.isGate) {
      drawJumpGate(g, body, state.time);
    } else if (body.biome === 'gas-giant') {
      drawRingedGiant(g, body);
    } else {
      drawWorldOrMoon(g, body, body.id === state.selectedBodyId, state.crewBonuses.drillMult);
    }
  }
}

function drawJumpGate(g, gate, t) {
  const gx = gate.x;
  const gy = gate.y;
  const pulse = 1 + Math.sin(t * 2.6) * 0.06;
  const gg = g.createRadialGradient(gx, gy, 4, gx, gy, 42 * pulse);
  gg.addColorStop(0, '#FFFFFF');
  gg.addColorStop(0.28, '#9333EA');
  gg.addColorStop(0.65, 'rgba(77,226,209,0.22)');
  gg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gg;
  g.beginPath();
  g.arc(gx, gy, 42 * pulse, 0, Math.PI * 2);
  g.fill();

  g.save();
  g.strokeStyle = '#F4B942';
  g.lineWidth = 2;
  g.setLineDash([5, 4]);
  g.beginPath();
  g.arc(gx, gy, 30, t * 0.35, t * 0.35 + Math.PI * 2);
  g.stroke();
  g.restore();

  g.fillStyle = '#E9D5FF';
  g.font = '900 13px Inter, system-ui, sans-serif';
  g.fillText(`${gate.name} · ${gate.subtitle}`, gx - 108, gy + 50);
}

function drawRingedGiant(g, p) {
  const px = p.x;
  const py = p.y;
  const pr = p.radius;

  // Gravity well concentric rings
  g.strokeStyle = 'rgba(77, 226, 209, 0.28)';
  g.lineWidth = 1.6;
  [pr * 1.45, pr * 1.95].forEach((R) => {
    g.beginPath();
    g.arc(px, py, R, 0, Math.PI * 2);
    g.stroke();
  });

  // Back ring
  g.save();
  g.translate(px, py);
  g.rotate(-0.24);
  g.beginPath();
  g.ellipse(0, 0, pr * 1.82, pr * 0.43, 0, Math.PI, Math.PI * 2);
  g.strokeStyle = 'rgba(244, 198, 120, 0.56)';
  g.lineWidth = 16;
  g.stroke();
  g.restore();

  // Painterly banded sphere with day/night terminator
  g.save();
  g.beginPath();
  g.arc(px, py, pr, 0, Math.PI * 2);
  g.clip();
  const pg = g.createRadialGradient(px - pr * 0.46, py - pr * 0.23, 14, px + 18, py + 12, pr * 1.25);
  pg.addColorStop(0, p.palette[0] || '#FFF5CC');
  pg.addColorStop(0.28, p.palette[1] || '#E8A550');
  pg.addColorStop(0.56, p.palette[2] || '#2A6D7D');
  pg.addColorStop(0.84, p.palette[3] || '#0D213B');
  pg.addColorStop(1, p.palette[4] || '#040915');
  g.fillStyle = pg;
  g.fillRect(px - pr, py - pr, pr * 2, pr * 2);

  for (let y = -pr * 0.8; y <= pr * 0.8; y += 17) {
    g.fillStyle = Math.round(y) % 34 === 0 ? 'rgba(255,235,180,0.19)' : 'rgba(14,48,78,0.24)';
    g.fillRect(px - pr, py + y, pr * 2, 8);
  }
  // Storm eye swirl
  g.fillStyle = 'rgba(255, 220, 150, 0.36)';
  g.beginPath();
  g.ellipse(px - 24, py + 20, 26, 12, -0.1, 0, Math.PI * 2);
  g.fill();
  g.restore();

  g.strokeStyle = 'rgba(255, 232, 165, 0.58)';
  g.lineWidth = 2.2;
  g.beginPath();
  g.arc(px, py, pr, 0, Math.PI * 2);
  g.stroke();

  // Front ring
  g.save();
  g.translate(px, py);
  g.rotate(-0.24);
  g.beginPath();
  g.ellipse(0, 0, pr * 1.82, pr * 0.43, 0, 0, Math.PI);
  g.strokeStyle = 'rgba(244, 198, 120, 0.80)';
  g.lineWidth = 16;
  g.stroke();
  g.beginPath();
  g.ellipse(0, 0, pr * 1.59, pr * 0.36, 0, 0, Math.PI);
  g.strokeStyle = 'rgba(77, 226, 209, 0.40)';
  g.lineWidth = 4.5;
  g.stroke();
  g.restore();

  g.fillStyle = '#FFE49E';
  g.font = '900 14px Inter, system-ui, sans-serif';
  g.fillText(`${p.name} · ${p.subtitle}`, px - 95, py - pr - 16);
}

function drawWorldOrMoon(g, m, selected, drillMult) {
  const mx = m.x;
  const my = m.y;
  const mr = m.radius;

  if (selected) {
    g.strokeStyle = 'rgba(77, 226, 209, 0.48)';
    g.lineWidth = 2.2;
    g.beginPath();
    g.arc(mx, my, mr + 22, 0, Math.PI * 2);
    g.stroke();
  }

  const mg = g.createRadialGradient(mx - mr * 0.36, my - mr * 0.24, 3, mx + 5, my + 4, mr * 1.2);
  mg.addColorStop(0, m.palette[0]);
  mg.addColorStop(0.48, m.palette[1]);
  mg.addColorStop(1, m.palette[2]);
  g.fillStyle = mg;
  g.beginPath();
  g.arc(mx, my, mr, 0, Math.PI * 2);
  g.fill();

  if (selected) {
    g.strokeStyle = '#4DE2D1';
    g.lineWidth = 2.8;
    const b = mr + 10;
    const arm = 14;
    [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ].forEach(([sx, sy]) => {
      g.beginPath();
      g.moveTo(mx + sx * b, my + sy * (b - arm));
      g.lineTo(mx + sx * b, my + sy * b);
      g.lineTo(mx + sx * (b - arm), my + sy * b);
      g.stroke();
    });
    g.fillStyle = '#4DE2D1';
    g.font = '900 15px Inter, system-ui, sans-serif';
    g.fillText(`${m.name} · ${m.subtitle}`, mx - 84, my + mr + 36);
    g.fillStyle = '#FFE49E';
    g.font = '800 13px Inter, system-ui, sans-serif';
    const yieldVal = Math.round((m.relicValue || 360) * drillMult);
    const subTxt = m.scanned ? `+${yieldVal} DATA · [E] DEPLOY ROVER` : '[Space] SCAN TO UNLOCK ROVER';
    g.fillText(subTxt, mx - 98, my + mr + 56);
  } else if (m.charted) {
    g.fillStyle = '#FFE49E';
    g.font = '900 12.5px Inter, system-ui, sans-serif';
    g.fillText(`${m.name} ✓ CHARTED`, mx - 50, my + mr + 18);
  } else {
    g.fillStyle = m.scanned ? '#4DE2D1' : '#A7F3D0';
    g.font = '800 12px Inter, system-ui, sans-serif';
    g.fillText(`${m.name} · ${m.scanned ? 'SCANNED' : 'UNSCANNED'}`, mx - 58, my + mr + 18);
  }
}
