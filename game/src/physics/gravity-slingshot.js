/**
 * Inverse-square gravity wells and sunlit slingshot trajectory planner.
 * Curving tangent around ringed storm giants or outer singularities yields free delta-v
 * and saves chemical fuel compared to cutting directly through dark umbra shadows.
 */

export function applyGravityWells(ship, planets, dt) {
  let totalPull = 0;
  let nearestWell = null;
  for (const p of planets) {
    if (!p.gravityStrength) continue;
    const dx = p.x - ship.x;
    const dy = p.y - ship.y;
    const dist = Math.hypot(dx, dy);
    if (dist > p.wellRadius || dist < p.radius * 0.85) continue;
    const pull = (p.gravityStrength * 1400) / Math.max(dist * dist, p.radius * p.radius * 1.4);
    ship.vx += (dx / dist) * pull * dt;
    ship.vy += (dy / dist) * pull * dt;
    totalPull += pull;
    nearestWell = p;
  }
  return { totalPull, nearestWell };
}

export function planSlingshotRoute({
  ship,
  giant,
  target,
  massPenaltyMult = 1.0,
  navBonus = 0,
  umbraFuelMult = 1.0,
}) {
  const directDist = Math.hypot(target.x - ship.x, target.y - ship.y);
  const directFuel = Math.max(6, Math.round((directDist / 31) * massPenaltyMult * umbraFuelMult));
  const directDays = Number((directDist / 900).toFixed(1));

  const freeDv = Math.round((giant.slingshotBaseDv || 160) * (1 + navBonus));
  const fuelSaved = Math.max(6, Math.round(directFuel * 0.64));
  const slingFuel = Math.max(3, directFuel - fuelSaved);
  const slingDays = Number((directDays * 3.2 + 0.2).toFixed(1));

  // Quadratic / cubic control points sweeping under the sunlit limb of the giant
  const cp1x = ship.x + (giant.x - ship.x) * 0.42;
  const cp1y = giant.y + giant.radius * 2.35;
  const cp2x = giant.x + (target.x - giant.x) * 0.34;
  const cp2y = giant.y + giant.radius * 2.48;

  return {
    giantName: giant.name,
    targetName: target.name,
    targetId: target.id,
    directFuel,
    directDays,
    slingFuel,
    slingDays,
    fuelSaved,
    freeDv,
    curve: {
      x0: ship.x,
      y0: ship.y,
      cp1x,
      cp1y,
      cp2x,
      cp2y,
      x1: target.x - target.radius - 4,
      y1: target.y + 8,
    },
    pillLabel: `SWING ${giant.shortName || giant.name.toUpperCase()}: +${freeDv} m/s FREE · -${fuelSaved} FUEL`,
  };
}
