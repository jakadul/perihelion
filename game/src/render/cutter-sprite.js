/**
 * Draws the Golden-Winged Solar Cutter and Rival Cutter VESPID spacecraft silhouettes.
 */

export function drawSolarCutter(g, ship) {
  g.save();
  g.translate(ship.x, ship.y);
  g.rotate(ship.heading);

  const plumeLen = ship.thrusting ? 92 : 76;
  const fl = g.createLinearGradient(-plumeLen, 0, -16, 0);
  if (ship.inShadow) {
    fl.addColorStop(0, 'rgba(242,92,77,0)');
    fl.addColorStop(0.5, 'rgba(242,92,77,0.88)');
    fl.addColorStop(1, '#FFF3C4');
  } else {
    fl.addColorStop(0, 'rgba(77,226,209,0)');
    fl.addColorStop(0.5, 'rgba(77,226,209,0.88)');
    fl.addColorStop(1, '#FFFFFF');
  }
  g.fillStyle = fl;
  g.beginPath();
  g.moveTo(-18, -8);
  g.lineTo(-plumeLen, 0);
  g.lineTo(-18, 8);
  g.closePath();
  g.fill();

  const sg = g.createLinearGradient(-10, -72, 24, 72);
  if (ship.inShadow) {
    sg.addColorStop(0, '#94A3B8');
    sg.addColorStop(0.5, '#475569');
    sg.addColorStop(1, '#1E293B');
  } else {
    sg.addColorStop(0, '#FFF5C8');
    sg.addColorStop(0.5, '#F4B942');
    sg.addColorStop(1, '#B86A14');
  }
  g.fillStyle = sg;
  g.strokeStyle = ship.inShadow ? '#CBD5E1' : '#FFF8DC';
  g.lineWidth = 2.2;
  g.beginPath();
  g.moveTo(15, -6);
  g.lineTo(-19, -74);
  g.lineTo(-2, -14);
  g.closePath();
  g.fill();
  g.stroke();

  g.beginPath();
  g.moveTo(15, 6);
  g.lineTo(-19, 74);
  g.lineTo(-2, 14);
  g.closePath();
  g.fill();
  g.stroke();

  g.fillStyle = '#F8F1E1';
  g.beginPath();
  g.moveTo(36, 0);
  g.lineTo(-19, -11);
  g.lineTo(-23, 0);
  g.lineTo(-19, 11);
  g.closePath();
  g.fill();

  g.fillStyle = '#4DE2D1';
  g.beginPath();
  g.arc(10, 0, 5, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

export function drawRivalCutter(g, rv) {
  g.save();
  if (rv.trail.length > 1) {
    g.strokeStyle = 'rgba(242, 92, 77, 0.45)';
    g.lineWidth = 2.5;
    g.beginPath();
    rv.trail.forEach((pt, i) => (i === 0 ? g.moveTo(pt.x, pt.y) : g.lineTo(pt.x, pt.y)));
    g.stroke();
  }
  g.translate(rv.x, rv.y);
  g.rotate(rv.heading);
  g.fillStyle = '#F25C4D';
  g.beginPath();
  g.moveTo(19, 0);
  g.lineTo(-13, -10);
  g.lineTo(-8, 0);
  g.lineTo(-13, 10);
  g.closePath();
  g.fill();
  g.restore();

  g.fillStyle = '#FF9C91';
  g.font = '800 12px Inter, system-ui, sans-serif';
  g.fillText('VESPID (RIVAL)', rv.x - 40, rv.y - 19);
}
