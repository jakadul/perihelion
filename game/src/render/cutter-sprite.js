/**
 * Draws the detailed mechanical Golden-Winged Solar Cutter (with ribbed gold-foil sails,
 * titanium spars, mounted relic cargo pods along the spine, and plasma plume) and Rival Cutter VESPID.
 */

export function drawSolarCutter(g, ship, cargoCount = 5) {
  g.save();
  g.translate(ship.x, ship.y);
  g.rotate(ship.heading);

  // Layered photonic / chemical ion exhaust plume
  const plumeLen = ship.thrusting ? 98 : 82;
  const outer = g.createLinearGradient(-plumeLen, 0, -16, 0);
  if (ship.inShadow) {
    outer.addColorStop(0, 'rgba(242,92,77,0)');
    outer.addColorStop(0.45, 'rgba(242,92,77,0.82)');
    outer.addColorStop(1, '#FFF3C4');
  } else {
    outer.addColorStop(0, 'rgba(77,226,209,0)');
    outer.addColorStop(0.42, 'rgba(77,226,209,0.75)');
    outer.addColorStop(0.82, 'rgba(180,255,250,0.95)');
    outer.addColorStop(1, '#FFFFFF');
  }
  g.fillStyle = outer;
  g.beginPath();
  g.moveTo(-20, -10);
  g.lineTo(-plumeLen, 0);
  g.lineTo(-20, 10);
  g.closePath();
  g.fill();

  // Inner white-hot ion core
  g.fillStyle = 'rgba(255,255,255,0.9)';
  g.beginPath();
  g.moveTo(-20, -4);
  g.lineTo(-plumeLen * 0.58, 0);
  g.lineTo(-20, 4);
  g.closePath();
  g.fill();

  // Ribbed golden-foil photonic sail panels (turn cool steel inside planet umbra shadow!)
  const sg = g.createLinearGradient(-12, -78, 22, 78);
  if (ship.inShadow) {
    sg.addColorStop(0, '#94A3B8');
    sg.addColorStop(0.5, '#475569');
    sg.addColorStop(1, '#1E293B');
  } else {
    sg.addColorStop(0, '#FFF8D6');
    sg.addColorStop(0.38, '#F6BF4E');
    sg.addColorStop(0.75, '#D9851E');
    sg.addColorStop(1, '#92400E');
  }
  g.fillStyle = sg;
  g.strokeStyle = ship.inShadow ? '#CBD5E1' : '#FFFBE6';
  g.lineWidth = 2.2;

  // Upper photonic wing + structural foil ribs
  g.beginPath();
  g.moveTo(16, -6);
  g.lineTo(-18, -78);
  g.lineTo(-28, -56);
  g.lineTo(-4, -14);
  g.closePath();
  g.fill();
  g.stroke();

  // Lower photonic wing
  g.beginPath();
  g.moveTo(16, 6);
  g.lineTo(-18, 78);
  g.lineTo(-28, 56);
  g.lineTo(-4, 14);
  g.closePath();
  g.fill();
  g.stroke();

  // Wing titanium spars & solar foil ribs
  g.strokeStyle = ship.inShadow ? 'rgba(203,213,225,0.45)' : 'rgba(255,248,214,0.68)';
  g.lineWidth = 1.2;
  [-1, 1].forEach((dir) => {
    g.beginPath();
    g.moveTo(12, dir * 8);
    g.lineTo(-19, dir * 72);
    g.moveTo(4, dir * 10);
    g.lineTo(-22, dir * 48);
    g.stroke();
  });

  // Detailed multi-segment ivory-brass hull & engine bell
  g.fillStyle = '#334155';
  g.fillRect(-26, -7, 10, 14);
  g.fillStyle = '#F8F1E1';
  g.strokeStyle = '#92400E';
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(40, 0);
  g.lineTo(14, -10);
  g.lineTo(-18, -12);
  g.lineTo(-24, 0);
  g.lineTo(-18, 12);
  g.lineTo(14, 10);
  g.closePath();
  g.fill();
  g.stroke();

  // Mounted glowing relic cargo pods along ship dorsal spine (reflects live cargo count!)
  const pods = Math.min(5, Math.max(0, cargoCount));
  for (let i = 0; i < pods; i++) {
    const px = -14 + i * 6.5;
    g.fillStyle = i % 2 === 0 ? '#F4B942' : '#4DE2D1';
    g.strokeStyle = '#0F172A';
    g.lineWidth = 1;
    g.beginPath();
    g.roundRect(px, -4.5, 5, 9, 2);
    g.fill();
    g.stroke();
  }

  // Luminous cyan astrolabe bridge canopy
  g.fillStyle = '#4DE2D1';
  g.beginPath();
  g.ellipse(22, 0, 6.5, 3.8, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#FFFFFF';
  g.beginPath();
  g.arc(24, -1, 1.8, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

export function drawRivalCutter(g, rv) {
  g.save();
  if (rv.trail.length > 1) {
    g.strokeStyle = 'rgba(242, 92, 77, 0.50)';
    g.lineWidth = 2.6;
    g.beginPath();
    rv.trail.forEach((pt, i) => (i === 0 ? g.moveTo(pt.x, pt.y) : g.lineTo(pt.x, pt.y)));
    g.stroke();
  }
  // Subtle crimson scanner arc around rival vessel
  g.strokeStyle = 'rgba(242, 92, 77, 0.34)';
  g.lineWidth = 1.6;
  g.beginPath();
  g.arc(rv.x, rv.y, 26, -0.6, 0.7);
  g.stroke();

  g.translate(rv.x, rv.y);
  g.rotate(rv.heading);
  // Twin-boom crimson interceptor hull
  g.fillStyle = '#DC2626';
  g.strokeStyle = '#FCA5A5';
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(22, 0);
  g.lineTo(-14, -12);
  g.lineTo(-8, -4);
  g.lineTo(-16, 0);
  g.lineTo(-8, 4);
  g.lineTo(-14, 12);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = '#FFE49E';
  g.beginPath();
  g.arc(6, 0, 3, 0, Math.PI * 2);
  g.fill();
  g.restore();

  g.fillStyle = '#FF9C91';
  g.font = '800 12px Inter, system-ui, sans-serif';
  g.fillText('VESPID (RIVAL)', rv.x - 40, rv.y - 22);
}
