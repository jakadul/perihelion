/**
 * Renders the sunlit deep-indigo space backdrop, golden solar corona rays,
 * deterministic starfield, concentric orbital light rings, The Light Line, and moving Coronal Flare.
 */

export function renderSpaceBackdrop(g, width, height, state) {
  const sunX = state.sunX;
  const sunY = state.sunY;

  const bg = g.createRadialGradient(sunX, sunY, 48, 280, sunY, 1260);
  bg.addColorStop(0, '#FFF6CA');
  bg.addColorStop(0.10, '#E37E30');
  bg.addColorStop(0.22, '#391D39');
  bg.addColorStop(0.48, '#0E1736');
  bg.addColorStop(1, '#040712');
  g.fillStyle = bg;
  g.fillRect(0, 0, width, height);

  // Subtle photonic sunlight beams radiating from left star
  g.save();
  for (let i = -5; i <= 5; i++) {
    g.beginPath();
    g.moveTo(sunX + 35, sunY);
    g.lineTo(width, sunY + i * 112);
    g.strokeStyle = 'rgba(255, 222, 142, 0.045)';
    g.lineWidth = 26;
    g.stroke();
  }
  g.restore();

  // Crisp deterministic starfield
  for (const st of state.stars) {
    g.fillStyle = st.warm ? 'rgba(255,232,172,0.85)' : 'rgba(210,230,255,0.72)';
    g.beginPath();
    g.arc(st.x, st.y, st.r, 0, Math.PI * 2);
    g.fill();
  }

  // Coronal Flare Wave sweeping outward from the star
  if (state.flare && state.flare.active) {
    g.save();
    g.beginPath();
    g.arc(sunX, sunY, state.flare.radius, -0.75, 0.75);
    g.strokeStyle = 'rgba(255, 134, 68, 0.68)';
    g.lineWidth = 5;
    g.stroke();

    g.beginPath();
    g.arc(sunX, sunY, state.flare.radius + 9, -0.75, 0.75);
    g.strokeStyle = 'rgba(255, 228, 160, 0.35)';
    g.lineWidth = 2;
    g.setLineDash([6, 6]);
    g.stroke();
    g.setLineDash([]);

    g.fillStyle = '#FFBE86';
    g.font = '900 12px Inter, system-ui, sans-serif';
    g.fillText('CORONAL FLARE · +40% SAIL SURGE', 16, 136);
    g.restore();
  }

  // Concentric Light Rings + dashed gold Light Line boundary
  g.save();
  [575, 860, 1130].forEach((R, idx) => {
    g.beginPath();
    g.arc(sunX, sunY, R, -0.78, 0.78);
    g.strokeStyle = idx === 0 ? 'rgba(244,185,66,0.72)' : 'rgba(130,170,255,0.14)';
    g.lineWidth = idx === 0 ? 2.5 : 1.1;
    if (idx === 0) g.setLineDash([10, 7]);
    else g.setLineDash([]);
    g.stroke();
  });
  g.restore();

  g.fillStyle = '#FFE49E';
  g.font = '900 12.5px Inter, system-ui, sans-serif';
  g.fillText('THE LIGHT LINE · PAST R4', 330, 118);
}

export function generateStarfield(seed = 42, count = 320, width = 1280, height = 655, offsetY = 48) {
  let s = seed;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  const stars = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      x: rnd() * width,
      y: offsetY + rnd() * height,
      r: rnd() < 0.14 ? 2.15 : 1.05,
      warm: rnd() < 0.25,
    });
  }
  return stars;
}
