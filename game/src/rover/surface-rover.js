/**
 * Playable 6-wheel planetary surface rover physics, terrain elevation, drilling, and battery return math.
 */

export function terrainHeightAt(x, seed = 1) {
  const w1 = Math.sin(x * 0.0062 + seed * 1.7) * 26;
  const w2 = Math.cos(x * 0.0145 + seed * 0.9) * 11;
  return 536 + w1 + w2;
}

export function createRoverMission(planet, seed = 1, crewGeoMult = 1.5, capBonus = 0) {
  const landerX = 180;
  const seamX = 710;
  const geyserX = 835;
  const maxCharge = 80 + capBonus;
  return {
    planetId: planet.id,
    planetName: planet.name,
    ring: planet.ring,
    biome: planet.biome || 'ice',
    seed,
    landerX,
    roverX: 250,
    roverY: terrainHeightAt(250, seed) - 18,
    vx: 0,
    vy: 0,
    grounded: true,
    facing: 1,
    wheelAngle: 0,
    charge: maxCharge,
    maxCharge,
    drilling: false,
    drillProgress: 0,
    seamX,
    seamExtracted: false,
    seamValue: Math.round((planet.relicValue || 360) * crewGeoMult),
    seamMass: planet.relicMass || 0.9,
    seamName: planet.seamName || 'Iridium Relic Seam',
    geyserX,
    geyserPhase: 0,
    sparks: [],
    statusNote: 'Drive [A/D] to Iridium Seam · [E] Drill · [L] Launch at Lander',
  };
}

export function computeRoverReturnCost(rover) {
  const distToLander = Math.abs(rover.roverX - rover.landerX);
  const backCost = Math.max(4, Math.round(distToLander * 0.132));
  const spare = Math.round(rover.charge - backCost);
  return {
    charge: Math.round(rover.charge),
    backCost,
    shortBy: spare < 0 ? Math.abs(spare) : 0,
    spare,
    pastRoverLine: spare < 0,
  };
}

export function stepRover(rover, input, eclipseWall, dt, hooks = {}) {
  const speed = 155;
  let moveDir = 0;
  if (input.left) moveDir -= 1;
  if (input.right) moveDir += 1;

  if (moveDir !== 0) {
    rover.vx = moveDir * speed;
    rover.facing = moveDir;
    rover.wheelAngle += moveDir * dt * 6.5;
  } else {
    rover.vx *= Math.max(0, 1 - dt * 10);
  }

  if (input.hop && rover.grounded && rover.charge > 2) {
    rover.vy = -245;
    rover.grounded = false;
    rover.charge = Math.max(0, rover.charge - 2.2);
    if (hooks.onHop) hooks.onHop();
  }

  rover.roverX = Math.max(96, Math.min(1190, rover.roverX + rover.vx * dt));
  const groundY = terrainHeightAt(rover.roverX, rover.seed) - 20;

  if (!rover.grounded) {
    rover.vy += 540 * dt;
    rover.roverY += rover.vy * dt;
    if (rover.roverY >= groundY) {
      rover.roverY = groundY;
      rover.vy = 0;
      rover.grounded = true;
    }
  } else {
    rover.roverY = groundY;
  }

  rover.geyserPhase += dt * 3.1;

  // Battery drain vs sunlit solar panel recharge
  const inEclipse = rover.roverX >= eclipseWall.x;
  const moveDrain = Math.abs(rover.vx) > 8 ? 4.4 : 0.7;
  const eclipseMult = inEclipse ? 2.1 : 1.0;
  const solarRecharge = inEclipse ? 0 : 1.65;
  rover.charge = Math.max(0, Math.min(rover.maxCharge, rover.charge + (solarRecharge - moveDrain * eclipseMult) * dt));

  // Laser drilling when near seam
  const nearSeam = Math.abs(rover.roverX - rover.seamX) < 145;
  if (input.drill && nearSeam && !rover.seamExtracted && rover.charge > 1) {
    rover.drilling = true;
    rover.charge = Math.max(0, rover.charge - 5.2 * dt);
    rover.drillProgress = Math.min(1, rover.drillProgress + dt * 0.58);
    if (rover.sparks.length < 28) {
      rover.sparks.push({
        x: rover.seamX - 6,
        y: terrainHeightAt(rover.seamX, rover.seed) - 12,
        vx: (Math.random() - 0.5) * 120,
        vy: -40 - Math.random() * 110,
        life: 0.45,
      });
    }
    if (rover.drillProgress >= 1) {
      rover.seamExtracted = true;
      rover.drilling = false;
      rover.statusNote = `EXTRACTED +${rover.seamValue} DATA (+${rover.seamMass} t) · Return to Lander [L]!`;
      if (hooks.onExtracted) hooks.onExtracted(rover);
    }
  } else {
    rover.drilling = false;
  }

  // Update drill sparks
  for (let i = rover.sparks.length - 1; i >= 0; i--) {
    const sp = rover.sparks[i];
    sp.x += sp.vx * dt;
    sp.y += sp.vy * dt;
    sp.vy += 260 * dt;
    sp.life -= dt;
    if (sp.life <= 0) rover.sparks.splice(i, 1);
  }

  // Automatic top-up near lander safe zone
  if (Math.abs(rover.roverX - rover.landerX) < 72) {
    rover.charge = Math.min(rover.maxCharge, rover.charge + 18 * dt);
  }
}
