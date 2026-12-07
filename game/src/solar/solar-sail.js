/**
 * Inverse-square photonic sail thrust model.
 * Sunlight powers free propulsion; past Ring 4 (The Light Line), solar flux drops sharply,
 * and inside a planet's umbra shadow cone sail thrust falls to zero.
 */

export const RING_FLUX = [1.0, 0.94, 0.84, 0.68, 0.34, 0.0];

export function solarFluxAtRing(ringIndex, refitBonus = 0) {
  const clamped = Math.max(0, Math.min(RING_FLUX.length - 1, ringIndex - 1));
  const base = RING_FLUX[clamped];
  if (base <= 0) return 0;
  return Math.min(1.35, base * (1 + refitBonus));
}

export function computeSailThrust({
  sunX,
  sunY,
  shipX,
  shipY,
  heading,
  ring,
  inShadow,
  inFlareRim,
  sailRefitBonus = 0,
}) {
  if (inShadow) {
    return {
      ax: 0,
      ay: 0,
      fluxPct: 0,
      freeThrust: false,
      label: 'SAILS COLD',
    };
  }
  const flux = solarFluxAtRing(ring, sailRefitBonus);
  if (flux <= 0.001) {
    return {
      ax: 0,
      ay: 0,
      fluxPct: 0,
      freeThrust: false,
      label: '0% SUN',
    };
  }
  const dx = shipX - sunX;
  const dy = shipY - sunY;
  const dist = Math.hypot(dx, dy) || 1;
  const ux = dx / dist;
  const uy = dy / dist;
  const hx = Math.cos(heading);
  const hy = Math.sin(heading);
  // Photonic tacking: catches sunlight even at broad angles via angled golden spinnaker wings
  const tackFactor = 0.52 + 0.48 * Math.max(0, ux * hx + uy * hy);
  const surge = inFlareRim ? 1.4 : 1.0;
  const mag = 128 * flux * tackFactor * surge;
  return {
    ax: hx * mag,
    ay: hy * mag,
    fluxPct: Math.round(flux * 100),
    freeThrust: true,
    surgeActive: inFlareRim,
    label: inFlareRim ? `${Math.round(flux * 100)}% SURGE` : `${Math.round(flux * 100)}% SUN`,
  };
}
