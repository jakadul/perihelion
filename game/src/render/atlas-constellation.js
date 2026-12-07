/**
 * Draws the 6 concentric luminosity rings and constellation jump-lane web for the Solar Atlas.
 */

export function drawAtlasConstellation(g, atlas) {
  const cx = atlas.centerX;
  const cy = atlas.centerY;

  // Astrolabe brass degree ticks around outer Ring-6 circle
  const outerR = atlas.ringRadii[atlas.ringRadii.length - 1] || 265;
  g.save();
  g.strokeStyle = 'rgba(244, 185, 66, 0.34)';
  for (let deg = 0; deg < 360; deg += 15) {
    const a = (deg * Math.PI) / 180;
    const tick = deg % 45 === 0 ? 10 : 5;
    g.lineWidth = deg % 45 === 0 ? 1.8 : 1;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * (outerR + 3), cy + Math.sin(a) * (outerR + 3));
    g.lineTo(cx + Math.cos(a) * (outerR + 3 + tick), cy + Math.sin(a) * (outerR + 3 + tick));
    g.stroke();
  }
  g.restore();

  atlas.ringRadii.forEach((R, i) => {
    g.beginPath();
    g.arc(cx, cy, R, 0, Math.PI * 2);
    g.strokeStyle = i === 3 ? '#F4B942' : i === 5 ? 'rgba(192,132,252,0.58)' : 'rgba(160, 190, 255, 0.24)';
    g.lineWidth = i === 3 ? 3 : 1.5;
    if (i === 3) g.setLineDash([8, 5]);
    else g.setLineDash([]);
    g.stroke();
    g.setLineDash([]);
    g.save();
    g.shadowColor = 'rgba(4, 7, 18, 0.98)';
    g.shadowBlur = 8;
    g.fillStyle = i >= 3 ? '#FFE49E' : '#94A8D4';
    g.font = '900 13.5px Inter, system-ui, sans-serif';
    // Uncluttered upper-right meridian (-1.12 rad) clear of all star nodes
    const lx = cx + Math.cos(-1.12) * R + 6;
    const ly = cy + Math.sin(-1.12) * R - 4;
    g.fillText(`R${i + 1} ×${i + 1}`, lx, ly);
    g.restore();
  });

  g.strokeStyle = 'rgba(130, 175, 255, 0.22)';
  g.lineWidth = 1.5;
  const byId = new Map(atlas.systems.map((s) => [s.id, s]));
  for (const [idA, idB] of atlas.lanes) {
    const a = byId.get(idA);
    const b = byId.get(idB);
    if (!a || !b) continue;
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.lineTo(b.x, b.y);
    g.stroke();
  }
}
