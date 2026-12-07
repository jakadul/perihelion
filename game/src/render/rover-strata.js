/**
 * Live Subsurface Stratigraphy Core-Radar inset displayed during Surface Rover missions.
 * Large bold typography ensures crystal readability even at thumbnail contact-sheet scale.
 */

export function renderSubsurfaceStrata(g, rover) {
  const bx = 24;
  const by = 92;
  const bw = 344;
  const bh = 152;

  g.save();
  g.fillStyle = 'rgba(7, 13, 28, 0.90)';
  g.strokeStyle = 'rgba(77, 226, 209, 0.85)';
  g.lineWidth = 2.6;
  g.beginPath();
  g.roundRect(bx, by, bw, bh, 10);
  g.fill();
  g.stroke();

  g.fillStyle = '#4DE2D1';
  g.font = '900 19px Inter, system-ui, sans-serif';
  g.fillText('CORE RADAR · CRYO GALE', bx + 14, by + 28);

  const lx = bx + 14;
  const ly = by + 40;
  const lw = bw - 28;
  g.fillStyle = '#4E9CB8';
  g.fillRect(lx, ly, lw, 24);
  g.fillStyle = '#254C6B';
  g.fillRect(lx, ly + 24, lw, 24);
  g.fillStyle = '#132842';
  g.fillRect(lx, ly + 48, lw, 28);

  // Glowing wavy Iridium Relic Vein
  g.strokeStyle = '#F4B942';
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(lx + 4, ly + 56);
  g.quadraticCurveTo(lx + lw * 0.45, ly + 38, lx + lw * 0.66, ly + 54);
  g.quadraticCurveTo(lx + lw * 0.85, ly + 66, lx + lw - 4, ly + 48);
  g.stroke();

  // Active vertical drill borehole
  const drillFrac = rover.seamExtracted ? 1 : Math.max(0.25, rover.drillProgress || 0.62);
  const boreX = lx + lw * 0.56;
  g.strokeStyle = '#FFFFFF';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(boreX, ly);
  g.lineTo(boreX, ly + 58 * drillFrac);
  g.stroke();
  g.fillStyle = '#4DE2D1';
  g.beginPath();
  g.arc(boreX, ly + 58 * drillFrac, 6.5, 0, Math.PI * 2);
  g.fill();

  g.fillStyle = '#FFE49E';
  g.font = '900 17px Inter, system-ui, sans-serif';
  const pct = Math.round(drillFrac * 100);
  g.fillText(`IRIDIUM VEIN · ${pct}% DRILLED`, bx + 14, by + bh - 10);
  g.restore();
}
