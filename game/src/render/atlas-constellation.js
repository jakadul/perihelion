/**
 * Draws the 6 concentric luminosity rings and constellation jump-lane web for the Solar Atlas.
 */

export function drawAtlasConstellation(g, atlas) {
  const cx = atlas.centerX;
  const cy = atlas.centerY;

  atlas.ringRadii.forEach((R, i) => {
    g.beginPath();
    g.arc(cx, cy, R, 0, Math.PI * 2);
    g.strokeStyle = i === 3 ? '#F4B942' : i === 5 ? 'rgba(192,132,252,0.55)' : 'rgba(160, 190, 255, 0.24)';
    g.lineWidth = i === 3 ? 3 : 1.5;
    if (i === 3) g.setLineDash([8, 5]);
    else g.setLineDash([]);
    g.stroke();
    g.setLineDash([]);
    g.fillStyle = i >= 3 ? '#FFE49E' : '#94A8D4';
    g.font = '900 14px Inter, system-ui, sans-serif';
    g.fillText(`R${i + 1} ×${i + 1}`, cx + R * 0.68 - 10, cy - R * 0.72);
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
