/**
 * Radial radar scan pulse wave emitted from the ship on [Space].
 * Sweeping across any unscanned world reveals its anomaly, relic yield, mass, and unlocks rover landing.
 */

export function createScanPulse(x, y, maxRadius = 460) {
  return {
    x,
    y,
    radius: 22,
    maxRadius,
    speed: 360,
    active: true,
    hitIds: new Set(),
  };
}

export function stepScanPulses(pulses, bodies, onBodyScanned, dt) {
  for (let i = pulses.length - 1; i >= 0; i--) {
    const p = pulses[i];
    p.radius += p.speed * dt;
    for (const body of bodies) {
      if (p.hitIds.has(body.id)) continue;
      const d = Math.hypot(body.x - p.x, body.y - p.y);
      if (Math.abs(d - p.radius) <= body.radius + 18) {
        p.hitIds.add(body.id);
        if (!body.scanned) {
          body.scanned = true;
          if (onBodyScanned) onBodyScanned(body);
        }
      }
    }
    if (p.radius >= p.maxRadius) {
      pulses.splice(i, 1);
    }
  }
}
