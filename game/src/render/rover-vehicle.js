/**
 * Renders the 6-wheel planetary Solar Rover chassis, rotating wheels, solar mast,
 * active cyan laser drill beam, and incandescent extraction sparks.
 */

export function drawRoverVehicle(g, rover, seamY) {
  g.save();
  g.translate(rover.roverX, rover.roverY);
  if (rover.drilling && !rover.seamExtracted) {
    const dx = rover.seamX - rover.roverX;
    const dy = seamY - 12 - rover.roverY;
    g.strokeStyle = '#4DE2D1';
    g.lineWidth = 6.5;
    g.beginPath();
    g.moveTo(52 * rover.facing, -4);
    g.lineTo(dx, dy);
    g.stroke();
    g.fillStyle = '#FFFFFF';
    g.beginPath();
    g.arc(dx, dy, 11, 0, Math.PI * 2);
    g.fill();
  }
  // Solar mast & collector wing
  g.strokeStyle = '#FFE29A';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(-14, -18);
  g.lineTo(-22, -56);
  g.stroke();
  g.fillStyle = '#F4B942';
  g.fillRect(-52, -68, 60, 14);
  // Chassis body
  g.fillStyle = '#F8F1E1';
  g.strokeStyle = '#141926';
  g.lineWidth = 3;
  g.beginPath();
  g.roundRect(-54, -22, 108, 36, 9);
  g.fill();
  g.stroke();
  g.fillStyle = '#4DE2D1';
  g.fillRect(rover.facing > 0 ? 14 : -42, -14, 28, 16);
  // Three articulated bogie wheels
  [-36, 0, 36].forEach((wxPos) => {
    g.fillStyle = '#182235';
    g.beginPath();
    g.arc(wxPos, 20, 15, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#F4B942';
    g.beginPath();
    g.arc(wxPos, 20, 6, 0, Math.PI * 2);
    g.fill();
  });
  g.restore();

  for (const sp of rover.sparks) {
    g.fillStyle = '#FFE8AB';
    g.beginPath();
    g.arc(sp.x, sp.y, 3.2, 0, Math.PI * 2);
    g.fill();
  }
}
