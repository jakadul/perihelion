/**
 * Renders the photographic sunlit deep-indigo cosmos with diagonal Milky Way nebula clouds,
 * diffraction-spiked bright stars, golden solar corona prominences, Light Line, and Coronal Flare.
 */

export function renderSpaceBackdrop(g, width, height, state) {
  const sunX = state.sunX;
  const sunY = state.sunY;

  // Deep luminous space gradient with glowing amber-gold solar limb on far left
  const bg = g.createRadialGradient(sunX, sunY, 48, 280, sunY, 1260);
  bg.addColorStop(0, '#FFF9D6');
  bg.addColorStop(0.09, '#EB8A34');
  bg.addColorStop(0.20, '#3C1E3C');
  bg.addColorStop(0.46, '#0E1736');
  bg.addColorStop(1, '#030610');
  g.fillStyle = bg;
  g.fillRect(0, 0, width, height);

  // Diagonal Milky Way volumetric nebula clouds across deep space
  g.save();
  const neb1 = g.createRadialGradient(540, 220, 30, 560, 260, 420);
  neb1.addColorStop(0, 'rgba(62, 134, 184, 0.16)');
  neb1.addColorStop(0.55, 'rgba(72, 46, 128, 0.08)');
  neb1.addColorStop(1, 'rgba(0, 0, 0, 0)');
  g.fillStyle = neb1;
  g.fillRect(0, 0, width, height);

  const neb2 = g.createRadialGradient(990, 540, 20, 960, 510, 360);
  neb2.addColorStop(0, 'rgba(77, 226, 209, 0.12)');
  neb2.addColorStop(0.5, 'rgba(139, 92, 246, 0.08)');
  neb2.addColorStop(1, 'rgba(0, 0, 0, 0)');
  g.fillStyle = neb2;
  g.fillRect(0, 0, width, height);
  g.restore();

  // Luminous golden solar prominence rim on far-left star limb
  g.save();
  const limb = g.createRadialGradient(sunX, sunY, 18, sunX, sunY, 175);
  limb.addColorStop(0, 'rgba(255, 252, 232, 0.96)');
  limb.addColorStop(0.35, 'rgba(255, 198, 92, 0.55)');
  limb.addColorStop(0.75, 'rgba(235, 120, 48, 0.16)');
  limb.addColorStop(1, 'rgba(0, 0, 0, 0)');
  g.fillStyle = limb;
  g.beginPath();
  g.arc(sunX, sunY, 175, 0, Math.PI * 2);
  g.fill();

  // Delicate golden photonic sunlight rays & solar-wind stream streaks
  for (let i = -5; i <= 5; i++) {
    g.beginPath();
    g.moveTo(sunX + 35, sunY);
    g.lineTo(width, sunY + i * 112);
    g.strokeStyle = 'rgba(255, 224, 148, 0.052)';
    g.lineWidth = 28;
    g.stroke();
  }
  // Fine photonic wind threads sweeping past the ship's solar sails
  for (let i = 0; i < 14; i++) {
    const wy = 115 + i * 38 + Math.sin(i * 2.1) * 14;
    const wx = 45 + (i * 97) % 390;
    const len = 58 + (i % 4) * 26;
    const sg = g.createLinearGradient(wx, wy, wx + len, wy + (wy - sunY) * 0.06);
    sg.addColorStop(0, 'rgba(255, 235, 175, 0)');
    sg.addColorStop(0.5, 'rgba(255, 230, 155, 0.22)');
    sg.addColorStop(1, 'rgba(255, 235, 175, 0)');
    g.strokeStyle = sg;
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(wx, wy);
    g.lineTo(wx + len, wy + (wy - sunY) * 0.06);
    g.stroke();
  }
  g.restore();

  // Multi-depth starfield with 4-point diffraction spikes on hero stars
  for (const st of state.stars) {
    g.fillStyle = st.warm ? 'rgba(255,235,178,0.88)' : 'rgba(214,234,255,0.78)';
    g.beginPath();
    g.arc(st.x, st.y, st.r, 0, Math.PI * 2);
    g.fill();
    if (st.spike) {
      g.strokeStyle = st.warm ? 'rgba(255,235,178,0.45)' : 'rgba(180,225,255,0.42)';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(st.x - 6, st.y);
      g.lineTo(st.x + 6, st.y);
      g.moveTo(st.x, st.y - 6);
      g.lineTo(st.x, st.y + 6);
      g.stroke();
    }
  }

  // Coronal Flare Wave sweeping outward from star with bright plasma rim glow
  if (state.flare && state.flare.active) {
    g.save();
    g.beginPath();
    g.arc(sunX, sunY, state.flare.radius, -0.75, 0.75);
    g.strokeStyle = 'rgba(255, 140, 66, 0.25)';
    g.lineWidth = 18;
    g.stroke();

    g.beginPath();
    g.arc(sunX, sunY, state.flare.radius, -0.75, 0.75);
    g.strokeStyle = 'rgba(255, 164, 88, 0.80)';
    g.lineWidth = 4;
    g.stroke();

    g.beginPath();
    g.arc(sunX, sunY, state.flare.radius + 9, -0.75, 0.75);
    g.strokeStyle = 'rgba(255, 232, 168, 0.42)';
    g.lineWidth = 1.8;
    g.setLineDash([6, 6]);
    g.stroke();
    g.setLineDash([]);

    g.shadowColor = 'rgba(2, 5, 14, 0.95)';
    g.shadowBlur = 8;
    g.fillStyle = '#FFBE86';
    g.font = '900 12.5px Inter, system-ui, sans-serif';
    g.fillText('CORONAL FLARE · +40% SAIL SURGE', 16, 118);
    g.restore();
  }

  // Concentric Light Rings + dashed gold Light Line boundary
  g.save();
  [575, 860, 1130].forEach((R, idx) => {
    g.beginPath();
    g.arc(sunX, sunY, R, -0.78, 0.78);
    g.strokeStyle = idx === 0 ? 'rgba(244,185,66,0.78)' : 'rgba(130,170,255,0.16)';
    g.lineWidth = idx === 0 ? 2.5 : 1.1;
    if (idx === 0) g.setLineDash([10, 7]);
    else g.setLineDash([]);
    g.stroke();
  });
  g.shadowColor = 'rgba(2, 5, 14, 0.95)';
  g.shadowBlur = 8;
  g.fillStyle = '#FFE49E';
  g.font = '900 12.5px Inter, system-ui, sans-serif';
  g.fillText('THE LIGHT LINE · PAST R4', 322, 112);
  g.restore();
}

export function generateStarfield(seed = 42, count = 380, width = 1280, height = 655, offsetY = 48) {
  let s = seed;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  const stars = [];
  for (let i = 0; i < count; i++) {
    const r = rnd() < 0.08 ? 2.3 : rnd() < 0.25 ? 1.5 : 0.95;
    stars.push({
      x: rnd() * width,
      y: offsetY + rnd() * height,
      r,
      warm: rnd() < 0.26,
      spike: r >= 2.2,
    });
  }
  return stars;
}
