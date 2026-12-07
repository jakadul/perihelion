/**
 * Expanding Coronal Flare Wave from the central star.
 * Surfing the outer golden rim yields a +40% free photonic sail surge;
 * lingering deep inside the plasma front heats hull shields.
 */

export function createCoronalFlare(initialRadius = 308) {
  return {
    radius: initialRadius,
    speed: 14,
    rimHalfWidth: 34,
    minRadius: 190,
    maxRadius: 680,
    active: true,
  };
}

export function stepCoronalFlare(flare, dt) {
  if (!flare.active) return;
  flare.radius += flare.speed * dt;
  if (flare.radius > flare.maxRadius) {
    flare.radius = flare.minRadius;
  }
}

export function evaluateFlareEffect(flare, sunX, sunY, shipX, shipY, hasFlareShield = false) {
  const dist = Math.hypot(shipX - sunX, shipY - sunY);
  const delta = dist - flare.radius;
  const distKm = Math.max(0, Math.round(Math.abs(delta) * 1.25));
  if (Math.abs(delta) <= flare.rimHalfWidth) {
    return {
      inRim: true,
      overheating: false,
      distKm,
      hullDrainPerSec: 0,
      status: 'FLARE RIM +40% SURGE',
    };
  }
  if (delta < -flare.rimHalfWidth && delta > -flare.rimHalfWidth * 2.4) {
    return {
      inRim: false,
      overheating: !hasFlareShield,
      distKm,
      hullDrainPerSec: hasFlareShield ? 0 : 1.8,
      status: hasFlareShield ? 'FLARE SHIELDED' : 'CORONAL HEAT!',
    };
  }
  return {
    inRim: false,
    overheating: false,
    distKm,
    hullDrainPerSec: 0,
    status: `Flare ${distKm} km`,
  };
}
