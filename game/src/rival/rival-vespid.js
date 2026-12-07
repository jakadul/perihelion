/**
 * Rival Cutter VESPID autonomous surveyor, live race tally, and interactive radio hail barter.
 */

export function createRivalVespid() {
  return {
    name: 'VESPID',
    x: 352,
    y: 294,
    vx: 16,
    vy: 5,
    heading: -0.14,
    trail: [
      { x: 260, y: 310 },
      { x: 306, y: 302 },
      { x: 352, y: 294 },
    ],
    playerWins: 6,
    rivalWins: 4,
    hailActive: true,
    hailTargetName: 'Cyrene IV',
    hailOfferFuel: 14,
    hailRequestRelic: 'Amber Core',
    hailRequestValue: 380,
    hailResolved: false,
    raceActive: false,
  };
}

export function stepRivalVespid(rival, targetPlanet, dt) {
  if (!targetPlanet) return;
  const dx = targetPlanet.x - rival.x;
  const dy = targetPlanet.y - rival.y;
  const dist = Math.hypot(dx, dy) || 1;
  const speed = rival.raceActive ? 42 : 12;
  if (dist > targetPlanet.radius + 54) {
    rival.vx = (dx / dist) * speed;
    rival.vy = (dy / dist) * speed;
    rival.x += rival.vx * dt;
    rival.y += rival.vy * dt;
    rival.heading = Math.atan2(rival.vy, rival.vx);
    if (rival.trail.length === 0 || Math.hypot(rival.x - rival.trail[rival.trail.length - 1].x, rival.y - rival.trail[rival.trail.length - 1].y) > 12) {
      rival.trail.push({ x: rival.x, y: rival.y });
      if (rival.trail.length > 18) rival.trail.shift();
    }
  }
}

export function acceptVespidTrade(state) {
  const rival = state.rival;
  if (!rival.hailActive) return { ok: false, message: 'No active hail' };
  const idx = state.cargo.findIndex((c) => c.name === rival.hailRequestRelic);
  const dropIdx = idx >= 0 ? idx : state.cargo.length - 1;
  if (dropIdx < 0) return { ok: false, message: 'No relic aboard to barter' };
  const [traded] = state.cargo.splice(dropIdx, 1);
  state.fuel += rival.hailOfferFuel;
  rival.hailActive = false;
  rival.hailResolved = true;
  rival.rivalWins += 1;
  state.tradesCompleted += 1;
  return {
    ok: true,
    traded,
    fuelGained: rival.hailOfferFuel,
    message: `Traded ${traded.name} to VESPID for +${rival.hailOfferFuel} t fuel!`,
  };
}

export function refuseVespidTrade(state) {
  const rival = state.rival;
  if (!rival.hailActive) return { ok: false, message: 'No active hail' };
  rival.hailActive = false;
  rival.hailResolved = true;
  rival.raceActive = true;
  return {
    ok: true,
    message: `Refused VESPID! Racing to scan & drill ${rival.hailTargetName} first!`,
  };
}
