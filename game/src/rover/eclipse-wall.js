/**
 * Advancing planetary Eclipse Shadow Wall during surface rover missions.
 * Once the wall sweeps past the rover, solar charging drops to zero and battery drain doubles.
 */

export function createEclipseWall(startX = 1160, speed = 13.5) {
  return {
    x: startX,
    speed,
    minX: 110,
    warnSeconds: 22,
  };
}

export function stepEclipseWall(wall, roverX, dt) {
  wall.x = Math.max(wall.minX, wall.x - wall.speed * dt);
  const gap = Math.max(0, wall.x - roverX);
  wall.warnSeconds = Math.max(0, Math.round(gap / Math.max(1, wall.speed)));
  return {
    secondsToRover: wall.warnSeconds,
    engulfed: roverX >= wall.x,
  };
}
