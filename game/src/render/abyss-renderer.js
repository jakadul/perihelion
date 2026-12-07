/**
 * Renders the gravitationally lensed Ring-6 Aphelion Abyss Black Hole (Interstellar-style
 * warped upper/lower Einstein photon arches + Doppler-boosted swirling accretion disk)
 * on the right half of the Split Observatory Atlas view.
 */

import { drawSolarCutter } from './cutter-sprite.js';

export function renderAbyssSingularity(g, width, height, state) {
  const bx = 310;
  const by = 415;
  const t = state.time || 0;

  const bg = g.createRadialGradient(bx, by, 30, bx, by, 440);
  bg.addColorStop(0, '#4C1D95');
  bg.addColorStop(0.32, '#1A0B36');
  bg.addColorStop(1, '#04050E');
  g.fillStyle = bg;
  g.fillRect(0, 0, width, height);

  // Starfield warped faintly around singularity
  let s = 77;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  for (let i = 0; i < 160; i++) {
    g.fillStyle = rnd() < 0.25 ? 'rgba(255, 232, 180, 0.72)' : 'rgba(215, 230, 255, 0.60)';
    g.beginPath();
    g.arc(rnd() * width, 86 + rnd() * 590, rnd() < 0.18 ? 2.0 : 1.0, 0, Math.PI * 2);
    g.fill();
  }

  // Gravitational lensing glow corona
  const pulse = 1 + Math.sin(t * 2.2) * 0.03;
  const halo = g.createRadialGradient(bx, by, 68, bx, by, 275 * pulse);
  halo.addColorStop(0, 'rgba(255, 232, 165, 0.96)');
  halo.addColorStop(0.28, 'rgba(244, 150, 92, 0.62)');
  halo.addColorStop(0.55, 'rgba(192, 132, 252, 0.34)');
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = halo;
  g.beginPath();
  g.arc(bx, by, 275 * pulse, 0, Math.PI * 2);
  g.fill();

  // Gravitationally lensed UPPER & LOWER warped Einstein photon arches!
  g.save();
  g.translate(bx, by);
  g.rotate(-0.18);
  // Upper lensed arch bending accretion light over top of horizon
  const upperGrad = g.createRadialGradient(0, -16, 74, 0, -16, 136);
  upperGrad.addColorStop(0, 'rgba(255, 250, 224, 0.95)');
  upperGrad.addColorStop(0.45, 'rgba(255, 188, 102, 0.72)');
  upperGrad.addColorStop(1, 'rgba(192, 132, 252, 0)');
  g.strokeStyle = upperGrad;
  g.lineWidth = 22;
  g.beginPath();
  g.arc(0, 0, 104, Math.PI * 1.05, Math.PI * 1.95);
  g.stroke();
  // Lower lensed arch bending light beneath horizon
  g.strokeStyle = 'rgba(244, 178, 110, 0.58)';
  g.lineWidth = 14;
  g.beginPath();
  g.arc(0, 0, 102, Math.PI * 0.08, Math.PI * 0.92);
  g.stroke();

  // Back horizontal accretion plasma disk
  g.beginPath();
  g.ellipse(0, 0, 256, 66, 0, Math.PI, Math.PI * 2);
  g.strokeStyle = 'rgba(255, 212, 135, 0.78)';
  g.lineWidth = 24;
  g.stroke();
  g.restore();

  // Pure jet-black Event Horizon + razor white-gold photon sphere
  g.fillStyle = '#020207';
  g.beginPath();
  g.arc(bx, by, 84, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#FFF7D6';
  g.lineWidth = 4.2;
  g.beginPath();
  g.arc(bx, by, 86, 0, Math.PI * 2);
  g.stroke();

  // Front Doppler-boosted multi-ring plasma disk (blazing white-gold on approaching left)
  g.save();
  g.translate(bx, by);
  g.rotate(-0.18);
  const diskGrad = g.createLinearGradient(-260, 0, 260, 0);
  diskGrad.addColorStop(0, '#FFFDF0');
  diskGrad.addColorStop(0.32, '#FFD584');
  diskGrad.addColorStop(0.68, '#E879F9');
  diskGrad.addColorStop(1, '#7E22CE');
  g.beginPath();
  g.ellipse(0, 0, 256, 66, 0, 0, Math.PI);
  g.strokeStyle = diskGrad;
  g.lineWidth = 26;
  g.stroke();
  g.beginPath();
  g.ellipse(0, 0, 198, 50, 0, 0, Math.PI);
  g.strokeStyle = 'rgba(255, 255, 255, 0.92)';
  g.lineWidth = 7;
  g.stroke();
  g.restore();

  // Doppler flare bloom on approaching left limb of accretion disk
  const doppler = g.createRadialGradient(bx - 165, by + 28, 6, bx - 165, by + 28, 92);
  doppler.addColorStop(0, 'rgba(255, 253, 240, 0.85)');
  doppler.addColorStop(0.45, 'rgba(255, 210, 125, 0.40)');
  doppler.addColorStop(1, 'rgba(255, 210, 125, 0)');
  g.fillStyle = doppler;
  g.beginPath();
  g.arc(bx - 165, by + 28, 92, 0, Math.PI * 2);
  g.fill();

  // Emerald escape slingshot arc (soft outer glow + crisp vector trajectory)
  g.save();
  g.strokeStyle = 'rgba(52, 211, 153, 0.28)';
  g.lineWidth = 15;
  g.beginPath();
  g.moveTo(514, 178);
  g.quadraticCurveTo(604, 415, 420, 616);
  g.stroke();
  g.strokeStyle = '#34D399';
  g.lineWidth = 5.5;
  g.beginPath();
  g.moveTo(514, 178);
  g.quadraticCurveTo(604, 415, 420, 616);
  g.stroke();
  g.restore();

  // Iconic Solar Cutter (cold steel sails in 0% sunlight + chemical burn plume!) grazing the horizon
  const shipY = 312 + Math.sin(t * 1.6) * 8;
  g.save();
  g.translate(552, shipY);
  g.scale(0.86, 0.86);
  drawSolarCutter(
    g,
    { x: 0, y: 0, heading: 1.44, inShadow: true, thrusting: true },
    state.cargo ? state.cargo.length : 5
  );
  g.restore();

  // Clean translucent emerald callout pill positioned clearly to the LEFT of the trajectory arc
  const dv = Math.round(state.abyss.freeDv * (1 + state.crewBonuses.slingBonus));
  const pillTxt = `+${dv} m/s FREE`;
  g.save();
  g.font = '900 20px Inter, system-ui, sans-serif';
  const pw = g.measureText(pillTxt).width + 24;
  const px = 328;
  const py = 188;
  g.fillStyle = 'rgba(6, 26, 28, 0.88)';
  g.strokeStyle = '#34D399';
  g.lineWidth = 2;
  g.beginPath();
  g.roundRect(px, py, pw, 36, 8);
  g.fill();
  g.stroke();
  g.fillStyle = '#5EEAD4';
  g.fillText(pillTxt, px + 12, py + 25);
  g.restore();
}
