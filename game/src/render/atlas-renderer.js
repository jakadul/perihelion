/**
 * Renders the interactive 28-System, 6-Luminosity-Ring Constellation Star Atlas on the left observatory canvas.
 */

import { drawAtlasConstellation } from './atlas-constellation.js';

export function renderStarAtlas(g, width, height, state) {
  const atlas = state.atlas;
  const cx = atlas.centerX;
  const cy = atlas.centerY;

  const bg = g.createRadialGradient(cx, cy, 10, cx, cy, 345);
  bg.addColorStop(0, '#FFE494');
  bg.addColorStop(0.11, '#B45309');
  bg.addColorStop(0.32, '#131D3E');
  bg.addColorStop(1, '#050814');
  g.fillStyle = bg;
  g.fillRect(0, 0, width, height);

  g.fillStyle = '#FFE49E';
  g.font = '900 28px Georgia, serif';
  g.fillText('28-SYSTEM SOLAR ATLAS', 22, 44);
  g.fillStyle = '#4DE2D1';
  g.font = '800 18px Inter, system-ui, sans-serif';
  g.fillText(`${atlas.totalWorlds} Worlds · 6 Light Rings (×1 → ×6)`, 22, 74);

  // 6 concentric luminosity rings & constellation jump lanes
  drawAtlasConstellation(g, atlas);

  // Draw all 28 star system nodes
  for (const sys of atlas.systems) {
    const isCurrent = sys.id === state.currentSystemId;
    const isTarget = sys.id === state.atlasTargetSystemId;
    g.fillStyle = isCurrent
      ? '#4DE2D1'
      : sys.isSingularity
        ? '#E9D5FF'
        : sys.charted
          ? '#FFE49E'
          : 'rgba(148,178,235,0.48)';
    g.beginPath();
    g.arc(sys.x, sys.y, isCurrent || isTarget ? 9 : sys.charted ? 5.2 : 4, 0, Math.PI * 2);
    g.fill();

    if (isTarget) {
      g.strokeStyle = '#34D399';
      g.lineWidth = 2.4;
      g.beginPath();
      g.arc(sys.x, sys.y, 15, 0, Math.PI * 2);
      g.stroke();
    }
  }

  // Central Home Anchor Sun
  g.fillStyle = '#FFF4C8';
  g.beginPath();
  g.arc(cx, cy, 17, 0, Math.PI * 2);
  g.fill();

  // Active Expedition Route through key milestone systems
  const routePts = [
    { x: cx, y: cy, label: 'HOME', ox: -24, oy: 30, col: '#FFF4C8' },
    { x: cx + 80, y: cy - 34, label: 'KHOR ✓', ox: 12, oy: 5, col: '#FFFFFF' },
    { x: cx + 132, y: cy + 64, label: 'SOLARIS ✓', ox: 12, oy: 6, col: '#FFFFFF' },
    { x: cx - 98, y: cy + 150, label: 'CYRENE ✓', ox: 12, oy: 8, col: '#4DE2D1' },
    { x: cx - 218, y: cy + 162, label: 'ABYSS ×6', ox: -38, oy: -20, col: '#E9D5FF' },
  ];
  g.strokeStyle = '#34D399';
  g.lineWidth = 4.5;
  g.beginPath();
  routePts.forEach((p, idx) => (idx === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y)));
  g.stroke();

  routePts.forEach((p, idx) => {
    g.save();
    g.fillStyle = p.col;
    g.beginPath();
    g.arc(p.x, p.y, idx === 4 ? 11 : 8, 0, Math.PI * 2);
    g.fill();
    g.shadowColor = 'rgba(4, 7, 18, 0.96)';
    g.shadowBlur = 8;
    g.font = '900 15px Inter, system-ui, sans-serif';
    g.fillText(p.label, p.x + p.ox, p.y + p.oy);
    g.restore();
  });

  const installedCount = state.refits.filter((r) => r.installed).length;
  g.fillStyle = '#FFE49E';
  g.font = '900 16.5px Inter, system-ui, sans-serif';
  g.fillText(`${installedCount}/${state.refits.length} SHIP REFITS · 14 CREW · 12 WONDERS`, 22, 766);
}
