/**
 * Dynamic alien surface weather (Cryo Gale wind gusts & drifting snow/ash particles)
 * during playable Surface Rover missions, affecting rover traction and thermal battery drain.
 */

export function createCryoWeather(biome = 'ice') {
  const particles = [];
  let s = 53;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  for (let i = 0; i < 65; i++) {
    particles.push({
      x: rnd() * 1280,
      y: 80 + rnd() * 590,
      speed: 85 + rnd() * 115,
      size: 1.5 + rnd() * 2.2,
    });
  }
  return {
    biome,
    windLabel: biome === 'ice' ? 'CRYO GALE 64 km/h' : 'ASH SQUALL 58 km/h',
    drainBonus: 0.35,
    particles,
  };
}

export function stepCryoWeather(weather, dt) {
  if (!weather) return;
  for (const p of weather.particles) {
    p.x -= p.speed * dt;
    p.y += p.speed * 0.22 * dt;
    if (p.x < 0) p.x = 1280;
    if (p.y > 675) p.y = 82;
  }
}

export function renderCryoWeather(g, weather) {
  if (!weather) return;
  g.save();
  g.strokeStyle = weather.biome === 'ice' ? 'rgba(210, 248, 255, 0.42)' : 'rgba(255, 198, 140, 0.42)';
  g.lineWidth = 1.6;
  for (const p of weather.particles) {
    g.beginPath();
    g.moveTo(p.x, p.y);
    g.lineTo(p.x + p.size * 5.2, p.y - p.size * 1.1);
    g.stroke();
  }
  g.restore();
}
