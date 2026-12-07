/**
 * Renders the articulated 6-wheel planetary Solar Rover chassis, rocker-bogie suspension,
 * tilted ribbed gold-foil solar mast, headlamp cone, active plasma laser drill beam, and sparks.
 */

export function drawRoverVehicle(g, rover, seamY) {
  const dir = rover.facing >= 0 ? 1 : -1;
  g.save();
  g.translate(rover.roverX, rover.roverY);

  // Soft ground shadow beneath rover wheels
  g.fillStyle = 'rgba(4, 12, 24, 0.56)';
  g.beginPath();
  g.ellipse(0, 34, 62, 9, 0, 0, Math.PI * 2);
  g.fill();

  // Warm forward headlamp light cone across the ice
  const lamp = g.createLinearGradient(44 * dir, -6, 168 * dir, 28);
  lamp.addColorStop(0, 'rgba(255, 244, 198, 0.42)');
  lamp.addColorStop(1, 'rgba(255, 244, 198, 0)');
  g.fillStyle = lamp;
  g.beginPath();
  g.moveTo(46 * dir, -10);
  g.lineTo(165 * dir, 14);
  g.lineTo(155 * dir, 36);
  g.lineTo(44 * dir, 2);
  g.closePath();
  g.fill();

  // Active layered cyan-white plasma drill beam + molten impact flare
  if (rover.drilling && !rover.seamExtracted) {
    const dx = rover.seamX - rover.roverX;
    const dy = seamY - 14 - rover.roverY;
    // Outer cyan glow beam
    g.strokeStyle = 'rgba(77, 226, 209, 0.35)';
    g.lineWidth = 14;
    g.beginPath();
    g.moveTo(54 * dir, -4);
    g.lineTo(dx, dy);
    g.stroke();
    // Crisp core laser beam
    g.strokeStyle = '#5EEAD4';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(54 * dir, -4);
    g.lineTo(dx, dy);
    g.stroke();
    g.strokeStyle = '#FFFFFF';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(54 * dir, -4);
    g.lineTo(dx, dy);
    g.stroke();
    // Incandescent impact core + halo
    const flare = g.createRadialGradient(dx, dy, 2, dx, dy, 28);
    flare.addColorStop(0, '#FFFFFF');
    flare.addColorStop(0.35, 'rgba(94, 234, 212, 0.92)');
    flare.addColorStop(0.75, 'rgba(244, 185, 66, 0.45)');
    flare.addColorStop(1, 'rgba(244, 185, 66, 0)');
    g.fillStyle = flare;
    g.beginPath();
    g.arc(dx, dy, 28, 0, Math.PI * 2);
    g.fill();
  }

  // Gimbaled solar mast + angled ribbed gold-foil collector wing
  g.strokeStyle = '#CBD5E1';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(-18, -22);
  g.lineTo(-26, -54);
  g.stroke();
  // Rear radio dish antenna
  g.strokeStyle = '#94A3B8';
  g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(-42, -20);
  g.lineTo(-48, -42);
  g.stroke();
  g.strokeStyle = '#4DE2D1';
  g.lineWidth = 2.2;
  g.beginPath();
  g.arc(-48, -46, 8, 0.25, Math.PI - 0.25);
  g.stroke();

  g.save();
  g.translate(-26, -56);
  g.rotate(-0.18);
  const wingG = g.createLinearGradient(-34, -8, 34, 8);
  wingG.addColorStop(0, '#FFF8D6');
  wingG.addColorStop(0.45, '#F4B942');
  wingG.addColorStop(1, '#B45309');
  g.fillStyle = wingG;
  g.strokeStyle = '#FFF8DC';
  g.lineWidth = 1.6;
  g.beginPath();
  g.roundRect(-34, -8, 68, 14, 3);
  g.fill();
  g.stroke();
  // Solar cell grid lines
  g.strokeStyle = 'rgba(120, 53, 15, 0.55)';
  g.lineWidth = 1;
  for (let gx = -20; gx <= 20; gx += 13) {
    g.beginPath();
    g.moveTo(gx, -7);
    g.lineTo(gx, 5);
    g.stroke();
  }
  g.restore();

  // Articulated rocker-bogie suspension struts
  g.strokeStyle = '#64748B';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(-38, 22);
  g.lineTo(-18, 6);
  g.lineTo(0, 22);
  g.moveTo(-18, 6);
  g.lineTo(20, 4);
  g.lineTo(38, 22);
  g.stroke();

  // Shaded beveled ceramic-titanium rover hull
  const bodyG = g.createLinearGradient(0, -26, 0, 14);
  bodyG.addColorStop(0, '#FFFDF5');
  bodyG.addColorStop(0.55, '#E2DAC4');
  bodyG.addColorStop(1, '#64748B');
  g.fillStyle = bodyG;
  g.strokeStyle = '#0F172A';
  g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(-54, 12);
  g.lineTo(-54, -14);
  g.lineTo(-34, -24);
  g.lineTo(30, -24);
  g.lineTo(54, -8);
  g.lineTo(54, 12);
  g.closePath();
  g.fill();
  g.stroke();

  // Dark metallic belly skid plate & brass trim stripe
  g.fillStyle = '#1E293B';
  g.fillRect(-50, 6, 100, 6);
  g.fillStyle = '#F4B942';
  g.fillRect(-46, -2, 60, 4);

  // Tinted cyan panoramic cockpit canopy with glass highlight
  const cabX = dir > 0 ? 14 : -44;
  g.fillStyle = '#0E7490';
  g.beginPath();
  g.roundRect(cabX, -18, 30, 16, 4);
  g.fill();
  g.fillStyle = '#4DE2D1';
  g.beginPath();
  g.roundRect(cabX + 2, -16, 26, 11, 3);
  g.fill();
  g.fillStyle = 'rgba(255, 255, 255, 0.72)';
  g.fillRect(cabX + 5, -14, 10, 3);

  // Forward drill emitter turret nozzle
  g.fillStyle = '#334155';
  g.fillRect(dir > 0 ? 48 : -60, -8, 12, 8);
  g.fillStyle = '#4DE2D1';
  g.fillRect(dir > 0 ? 58 : -62, -6, 3, 4);

  // Three articulated treaded bogie wheels with metallic spokes
  [-38, 0, 38].forEach((wxPos) => {
    g.fillStyle = '#0F172A';
    g.strokeStyle = '#475569';
    g.lineWidth = 2.4;
    g.beginPath();
    g.arc(wxPos, 22, 15, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = '#334155';
    g.beginPath();
    g.arc(wxPos, 22, 9.5, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#F4B942';
    g.beginPath();
    g.arc(wxPos, 22, 5.2, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#FFF8DC';
    g.beginPath();
    g.arc(wxPos - 1.5, 20.5, 1.8, 0, Math.PI * 2);
    g.fill();
  });
  g.restore();

  // Incandescent drill sparks
  for (const sp of rover.sparks) {
    g.fillStyle = '#FFE8AB';
    g.beginPath();
    g.arc(sp.x, sp.y, 3.2, 0, Math.PI * 2);
    g.fill();
  }
}
