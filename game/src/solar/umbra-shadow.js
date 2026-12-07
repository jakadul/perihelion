/**
 * Geometric planet umbra shadow cones projected radially away from the system star.
 * Entering an umbra cone turns photonic sails cold so every maneuver burns chemical fuel.
 */

export function computeUmbraCone(sunX, sunY, planet) {
  const dx = planet.x - sunX;
  const dy = planet.y - sunY;
  const dist = Math.hypot(dx, dy) || 1;
  const ux = dx / dist;
  const uy = dy / dist;
  const px = -uy;
  const py = ux;
  const r = planet.radius;
  const length = 900;
  const spread = 24;

  const t1x = planet.x + px * r;
  const t1y = planet.y + py * r;
  const t2x = planet.x - px * r;
  const t2y = planet.y - py * r;

  const e1x = t1x + ux * length + px * spread;
  const e1y = t1y + uy * length + py * spread;
  const e2x = t2x + ux * length - px * spread;
  const e2y = t2y + uy * length - py * spread;

  return {
    planetId: planet.id,
    ux,
    uy,
    px,
    py,
    t1x,
    t1y,
    t2x,
    t2y,
    e1x,
    e1y,
    e2x,
    e2y,
    radius: r,
    originX: planet.x,
    originY: planet.y,
  };
}

export function isPointInUmbra(x, y, sunX, sunY, planets) {
  for (const planet of planets) {
    if (!planet.castsShadow) continue;
    const dx = planet.x - sunX;
    const dy = planet.y - sunY;
    const dist = Math.hypot(dx, dy) || 1;
    const ux = dx / dist;
    const uy = dy / dist;
    const relX = x - planet.x;
    const relY = y - planet.y;
    const along = relX * ux + relY * uy;
    if (along <= 0) continue;
    const perp = Math.abs(-relX * uy + relY * ux);
    const coneHalfWidth = planet.radius + (along / 900) * 24;
    if (perp <= coneHalfWidth) {
      return { inShadow: true, occluder: planet };
    }
  }
  return { inShadow: false, occluder: null };
}
