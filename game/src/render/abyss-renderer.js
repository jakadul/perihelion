/**
 * Renders the animated Ring-6 Aphelion Abyss Black Hole Slingshot scene on the right observatory canvas.
 */

export function renderAbyssSingularity(g, width, height, state) {
  const bx = 310;
  const by = 415;
  const t = state.time || 0;

  const bg = g.createRadialGradient(bx, by, 30, bx, by, 440);
  bg.addColorStop(0, '#4C1D95');
  bg.addColorStop(0.35, '#1A0B36');
  bg.addColorStop(1, '#04050E');
  g.fillStyle = bg;
  g.fillRect(0, 0, width, height);

  // Subtle background stars around the dark well
  let s = 77;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  for (let i = 0; i < 120; i++) {
    g.fillStyle = 'rgba(220, 232, 255, 0.55)';
    g.beginPath();
    g.arc(rnd() * width, 90 + rnd() * 580, rnd() < 0.2 ? 1.9 : 1.0, 0, Math.PI * 2);
    g.fill();
  }

  // Outer gravitational lensing corona
  const pulse = 1 + Math.sin(t * 2.2) * 0.03;
  const halo = g.createRadialGradient(bx, by, 65, bx, by, 260 * pulse);
  halo.addColorStop(0, 'rgba(255, 215, 130, 0.95)');
  halo.addColorStop(0.32, 'rgba(232, 121, 249, 0.55)');
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = halo;
  g.beginPath();
  g.arc(bx, by, 260 * pulse, 0, Math.PI * 2);
  g.fill();

  // Back accretion disk
  g.save();
  g.translate(bx, by);
  g.rotate(-0.2);
  g.beginPath();
  g.ellipse(0, 0, 245, 66, 0, Math.PI, Math.PI * 2);
  g.strokeStyle = 'rgba(255, 224, 150, 0.85)';
  g.lineWidth = 24;
  g.stroke();
  g.restore();

  // Pure jet-black Event Horizon + glowing golden photon ring
  g.fillStyle = '#020208';
  g.beginPath();
  g.arc(bx, by, 84, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#FFF4C8';
  g.lineWidth = 4;
  g.beginPath();
  g.arc(bx, by, 86, 0, Math.PI * 2);
  g.stroke();

  // Front accretion disk
  g.save();
  g.translate(bx, by);
  g.rotate(-0.2);
  g.beginPath();
  g.ellipse(0, 0, 245, 66, 0, 0, Math.PI);
  g.strokeStyle = 'rgba(255, 232, 175, 0.95)';
  g.lineWidth = 24;
  g.stroke();
  g.beginPath();
  g.ellipse(0, 0, 185, 48, 0, 0, Math.PI);
  g.strokeStyle = 'rgba(255, 255, 255, 0.88)';
  g.lineWidth = 7;
  g.stroke();
  g.restore();

  // Emerald escape slingshot arc + Golden Solar Cutter grazing the gravity well
  g.strokeStyle = '#34D399';
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(510, 175);
  g.quadraticCurveTo(605, 415, 415, 615);
  g.stroke();

  const shipY = 305 + Math.sin(t * 1.6) * 8;
  g.save();
  g.translate(546, shipY);
  g.rotate(1.42);
  g.fillStyle = '#F4B942';
  g.strokeStyle = '#FFF8DC';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(14, -5);
  g.lineTo(-18, -64);
  g.lineTo(-2, -12);
  g.closePath();
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(14, 5);
  g.lineTo(-18, 64);
  g.lineTo(-2, 12);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = '#F8F1E1';
  g.beginPath();
  g.moveTo(32, 0);
  g.lineTo(-18, -10);
  g.lineTo(-22, 0);
  g.lineTo(-18, 10);
  g.closePath();
  g.fill();
  g.restore();

  const dv = Math.round(state.abyss.freeDv * (1 + state.crewBonuses.slingBonus));
  g.fillStyle = '#34D399';
  g.font = '900 24px Inter, system-ui, sans-serif';
  g.fillText(`+${dv} m/s FREE`, 418, 222);
}
