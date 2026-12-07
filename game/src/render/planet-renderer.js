/**
 * Renders procedural FBM-textured planets, Cassini-gap volumetric dust rings,
 * geometric umbra shadow cones, astrolabe gravity wells, scan brackets, and jump gates.
 */

import { computeUmbraCone } from '../solar/umbra-shadow.js';
import { getPlanetSprite } from './planet-textures.js';

export function renderUmbraShadows(g, state) {
  for (const body of state.bodies) {
    if (!body.castsShadow) continue;
    const cone = computeUmbraCone(state.sunX, state.sunY, body);
    const sh = g.createLinearGradient(cone.originX, cone.originY, 1280, cone.originY - 24);
    sh.addColorStop(0, 'rgba(2, 4, 12, 0.95)');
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

    g.strokeStyle = 'rgba(242, 92, 77, 0.65)';
    g.lineWidth = 2.2;
    g.setLineDash([6, 6]);
    g.beginPath();
    g.moveTo(cone.t1x, cone.t1y);
    g.lineTo(Math.min(1275, cone.e1x), cone.t1y + cone.uy * 520 + cone.py * 12);
    g.moveTo(cone.t2x, cone.t2y);
    g.lineTo(Math.min(1275, cone.e2x), cone.t2y + cone.uy * 520 - cone.py * 12);
    g.stroke();
    g.setLineDash([]);

    const labelX = Math.min(935, body.x + body.radius + 88);
    g.shadowColor = 'rgba(2, 5, 14, 0.96)';
    g.shadowBlur = 10;
    g.fillStyle = '#FF9C91';
    g.font = '900 15px Inter, system-ui, sans-serif';
    g.fillText('UMBRA SHADOW · SAILS COLD', labelX, body.y - 6);
    g.fillStyle = '#DCE6FF';
    g.font = '700 13px Inter, system-ui, sans-serif';
    const cutFuel = state.routePlan ? state.routePlan.directFuel : 22;
    g.fillText(`Direct cut burns ${cutFuel} t fuel`, labelX, body.y + 14);
    g.restore();
  }
}

export function renderCelestialBodies(g, state) {
  for (const body of state.bodies) {
    if (body.isGate) {
      drawJumpGate(g, body, state.time);
    } else if (body.biome === 'gas-giant') {
      drawRingedGiant(g, body, state.seed);
    } else {
      drawWorldOrMoon(g, body, body.id === state.selectedBodyId, state.crewBonuses.drillMult, state.seed);
    }
  }
}

function drawJumpGate(g, gate, t) {
  const gx = gate.x;
  const gy = gate.y;
  const pulse = 1 + Math.sin(t * 2.6) * 0.06;
  const gg = g.createRadialGradient(gx, gy, 3, gx, gy, 46 * pulse);
  gg.addColorStop(0, '#FFFFFF');
  gg.addColorStop(0.24, '#C084FC');
  gg.addColorStop(0.58, 'rgba(77,226,209,0.28)');
  gg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gg;
  g.beginPath();
  g.arc(gx, gy, 46 * pulse, 0, Math.PI * 2);
  g.fill();

  g.save();
  g.strokeStyle = '#F4B942';
  g.lineWidth = 2.2;
  g.setLineDash([5, 4]);
  g.beginPath();
  g.arc(gx, gy, 31, t * 0.35, t * 0.35 + Math.PI * 2);
  g.stroke();
  g.restore();

  g.save();
  g.shadowColor = 'rgba(2, 5, 14, 0.96)';
  g.shadowBlur = 8;
  g.fillStyle = '#E9D5FF';
  g.font = '900 13.5px Inter, system-ui, sans-serif';
  g.fillText(`${gate.name} · ${gate.subtitle}`, gx - 118, gy - 46);
  g.restore();
}

function drawRingedGiant(g, p, seed) {
  const px = p.x;
  const py = p.y;
  const pr = p.radius;

  // Astrolabe gravity well concentric rings
  g.strokeStyle = 'rgba(77, 226, 209, 0.30)';
  g.lineWidth = 1.6;
  [pr * 1.45, pr * 1.95].forEach((R) => {
    g.beginPath();
    g.arc(px, py, R, 0, Math.PI * 2);
    g.stroke();
  });

  // Back multi-band planetary ring with Cassini gap
  g.save();
  g.translate(px, py);
  g.rotate(-0.24);
  g.beginPath();
  g.ellipse(0, 0, pr * 1.92, pr * 0.45, 0, Math.PI, Math.PI * 2);
  g.strokeStyle = 'rgba(244, 198, 120, 0.45)';
  g.lineWidth = 12;
  g.stroke();
  g.beginPath();
  g.ellipse(0, 0, pr * 1.68, pr * 0.39, 0, Math.PI, Math.PI * 2);
  g.strokeStyle = 'rgba(255, 226, 165, 0.52)';
  g.lineWidth = 10;
  g.stroke();
  g.restore();

  // Soft solar atmospheric aura behind planet
  const aura = g.createRadialGradient(px - pr * 0.3, py - pr * 0.1, pr * 0.7, px, py, pr * 1.24);
  aura.addColorStop(0, 'rgba(255, 228, 160, 0.36)');
  aura.addColorStop(0.65, 'rgba(77, 226, 209, 0.12)');
  aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
  g.fillStyle = aura;
  g.beginPath();
  g.arc(px, py, pr * 1.24, 0, Math.PI * 2);
  g.fill();

  // Procedural spherical FBM-textured storm giant sprite!
  const sprite = getPlanetSprite(p.id, pr, 'gas-giant', seed);
  g.drawImage(sprite.canvas, px - sprite.size * 0.5, py - sprite.size * 0.5);

  // Front multi-band Cassini-gap ring + glittering dust ice particles!
  g.save();
  g.translate(px, py);
  g.rotate(-0.24);
  g.beginPath();
  g.ellipse(0, 0, pr * 1.92, pr * 0.45, 0, 0, Math.PI);
  g.strokeStyle = 'rgba(244, 198, 120, 0.72)';
  g.lineWidth = 12;
  g.stroke();
  g.beginPath();
  g.ellipse(0, 0, pr * 1.68, pr * 0.39, 0, 0, Math.PI);
  g.strokeStyle = 'rgba(255, 232, 178, 0.85)';
  g.lineWidth = 9;
  g.stroke();
  g.beginPath();
  g.ellipse(0, 0, pr * 1.50, pr * 0.34, 0, 0, Math.PI);
  g.strokeStyle = 'rgba(77, 226, 209, 0.44)';
  g.lineWidth = 4;
  g.stroke();

  // Glittering ringlet ice particles on front arc
  let s = 19;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 90; i++) {
    const a = rnd() * Math.PI;
    const rr = pr * (1.48 + rnd() * 0.48);
    const rx = Math.cos(a) * rr;
    const ry = Math.sin(a) * rr * 0.23;
    g.fillStyle = rnd() < 0.35 ? 'rgba(255,250,220,0.85)' : 'rgba(244,198,120,0.65)';
    g.fillRect(rx, ry, 2, 1.5);
  }
  g.restore();

  g.save();
  g.shadowColor = 'rgba(2, 5, 14, 0.96)';
  g.shadowBlur = 8;
  g.fillStyle = '#FFE49E';
  g.font = '900 14.5px Inter, system-ui, sans-serif';
  g.fillText(`${p.name} · ${p.subtitle}`, px - 95, py - pr - 18);
  g.restore();
}

function drawWorldOrMoon(g, m, selected, drillMult, seed) {
  const mx = m.x;
  const my = m.y;
  const mr = m.radius;

  if (selected) {
    g.strokeStyle = 'rgba(77, 226, 209, 0.50)';
    g.lineWidth = 2.2;
    g.beginPath();
    g.arc(mx, my, mr + 22, 0, Math.PI * 2);
    g.stroke();
  }

  // Procedural spherical FBM-textured moon/world sprite!
  const sprite = getPlanetSprite(m.id, mr, m.biome || 'ice', seed);
  g.drawImage(sprite.canvas, mx - sprite.size * 0.5, my - sprite.size * 0.5);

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
    g.save();
    g.shadowColor = 'rgba(2, 5, 14, 0.96)';
    g.shadowBlur = 8;
    g.fillStyle = '#4DE2D1';
    g.font = '900 15px Inter, system-ui, sans-serif';
    g.fillText(`${m.name} · ${m.subtitle}`, mx - 84, my + mr + 32);
    g.fillStyle = '#FFE49E';
    g.font = '800 13px Inter, system-ui, sans-serif';
    const yieldVal = Math.round((m.relicValue || 360) * drillMult);
    const subTxt = m.scanned ? `+${yieldVal} DATA · [E] DEPLOY ROVER` : '[Space] SCAN TO UNLOCK ROVER';
    g.fillText(subTxt, mx - 98, my + mr + 52);
    g.restore();
  } else if (m.charted) {
    g.save();
    g.shadowColor = 'rgba(2, 5, 14, 0.96)';
    g.shadowBlur = 8;
    g.fillStyle = '#FFE49E';
    g.font = '900 13px Inter, system-ui, sans-serif';
    g.fillText(`${m.name} ✓ CHARTED`, mx + mr + 10, my + 5);
    g.restore();
  } else {
    g.save();
    g.shadowColor = 'rgba(2, 5, 14, 0.96)';
    g.shadowBlur = 8;
    g.fillStyle = m.scanned ? '#4DE2D1' : '#A7F3D0';
    g.font = '800 12.5px Inter, system-ui, sans-serif';
    g.fillText(`${m.name} · ${m.scanned ? 'SCANNED' : 'UNSCANNED'}`, mx - 58, my + mr + 20);
    g.restore();
  }
}
