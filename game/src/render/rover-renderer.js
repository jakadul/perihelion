/**
 * Renders the Playable Surface Rover scene: towering ringed giant on the alien horizon,
 * mountain ridges, procedural terrain, cryo geysers, Iridium crystal seam, landed Solar Cutter,
 * return-charge arc, 6-wheel Rover with laser drill sparks, and advancing dark Eclipse Wall.
 */

import { computeRoverReturnCost, terrainHeightAt } from '../rover/surface-rover.js';
import { getBiomeProfile } from '../data/biomes.js';
import { drawRoverVehicle } from './rover-vehicle.js';

export function renderRoverScene(g, width, height, rover, eclipseWall) {
  const biome = getBiomeProfile(rover.biome);
  const sky = g.createLinearGradient(0, 74, 0, 560);
  sky.addColorStop(0, biome.sky[0]);
  sky.addColorStop(0.55, biome.sky[1]);
  sky.addColorStop(1, biome.sky[2]);
  g.fillStyle = sky;
  g.fillRect(0, 0, width, height);

  // Starfield above alien horizon
  let s = 19 + rover.seed * 7;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  for (let i = 0; i < 120; i++) {
    g.fillStyle = 'rgba(240, 248, 255, 0.78)';
    g.beginPath();
    g.arc(rnd() * 980, 82 + rnd() * 310, rnd() < 0.2 ? 2.2 : 1.1, 0, Math.PI * 2);
    g.fill();
  }

  // Towering ringed Solaris VI rising over horizon
  g.save();
  const gx = 520;
  const gy = 315;
  const gr = 180;
  const pg = g.createRadialGradient(gx - 70, gy - 40, 20, gx, gy, gr * 1.15);
  pg.addColorStop(0, '#FFEAB0');
  pg.addColorStop(0.45, '#DE9446');
  pg.addColorStop(0.85, '#25526B');
  pg.addColorStop(1, '#091529');
  g.fillStyle = pg;
  g.beginPath();
  g.arc(gx, gy, gr, 0, Math.PI * 2);
  g.fill();
  g.translate(gx, gy);
  g.rotate(-0.22);
  g.strokeStyle = 'rgba(255, 224, 150, 0.68)';
  g.lineWidth = 19;
  g.beginPath();
  g.ellipse(0, 0, 290, 60, 0, 0, Math.PI);
  g.stroke();
  g.restore();

  // Distant mountain ridge silhouette
  g.fillStyle = biome.ridge;
  g.beginPath();
  g.moveTo(0, 520);
  g.lineTo(180, 390);
  g.lineTo(360, 480);
  g.lineTo(610, 355);
  g.lineTo(840, 470);
  g.lineTo(1060, 370);
  g.lineTo(1280, 450);
  g.lineTo(1280, 700);
  g.lineTo(0, 700);
  g.closePath();
  g.fill();

  // Procedural foreground terrain curve
  const tg = g.createLinearGradient(0, 495, 0, 700);
  tg.addColorStop(0, biome.ground[0]);
  tg.addColorStop(0.35, biome.ground[1]);
  tg.addColorStop(1, biome.ground[2]);
  g.fillStyle = tg;
  g.beginPath();
  g.moveTo(0, terrainHeightAt(0, rover.seed));
  for (let x = 20; x <= width; x += 20) {
    g.lineTo(x, terrainHeightAt(x, rover.seed));
  }
  g.lineTo(width, 720);
  g.lineTo(0, 720);
  g.closePath();
  g.fill();

  // Pulsing Cryo Geyser plume
  const gBaseY = terrainHeightAt(rover.geyserX, rover.seed) + 4;
  const plumeH = 300 + Math.sin(rover.geyserPhase) * 38;
  const gp = g.createLinearGradient(rover.geyserX, gBaseY, rover.geyserX, gBaseY - plumeH);
  gp.addColorStop(0, 'rgba(130, 250, 255, 0.94)');
  gp.addColorStop(1, 'rgba(130, 250, 255, 0)');
  g.fillStyle = gp;
  g.beginPath();
  g.moveTo(rover.geyserX - 16, gBaseY);
  g.lineTo(rover.geyserX - 52, gBaseY - plumeH);
  g.lineTo(rover.geyserX + 52, gBaseY - plumeH);
  g.lineTo(rover.geyserX + 16, gBaseY);
  g.closePath();
  g.fill();

  // Advancing Dark Eclipse Wall sweeping from right
  const wx = eclipseWall.x;
  const ew = g.createLinearGradient(wx - 50, 0, Math.min(width, wx + 295), 0);
  ew.addColorStop(0, 'rgba(4, 7, 18, 0)');
  ew.addColorStop(0.28, 'rgba(4, 7, 18, 0.88)');
  ew.addColorStop(1, 'rgba(3, 5, 14, 0.97)');
  g.fillStyle = ew;
  g.fillRect(Math.max(0, wx - 65), 74, width - Math.max(0, wx - 65), 614);

  g.save();
  g.strokeStyle = '#F25C4D';
  g.lineWidth = 4.5;
  g.setLineDash([12, 8]);
  g.beginPath();
  g.moveTo(wx, 80);
  g.lineTo(wx, 686);
  g.stroke();
  g.restore();

  g.fillStyle = '#FF9C91';
  g.font = '900 26px Inter, system-ui, sans-serif';
  g.fillText('ECLIPSE WALL', Math.min(1040, wx + 22), 224);
  g.fillStyle = '#F5F7FF';
  g.font = '800 19px Inter, system-ui, sans-serif';
  g.fillText('Solar charge → 0', Math.min(1040, wx + 22), 254);

  // Landed Golden Solar Cutter (Safe Zone)
  const ly = terrainHeightAt(rover.landerX, rover.seed) - 36;
  g.save();
  g.translate(rover.landerX, ly);
  g.strokeStyle = '#F4B942';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(-26, 20);
  g.lineTo(-42, 46);
  g.moveTo(26, 20);
  g.lineTo(42, 46);
  g.stroke();
  g.fillStyle = '#F8F1E1';
  g.beginPath();
  g.moveTo(0, -56);
  g.lineTo(30, 20);
  g.lineTo(-30, 20);
  g.closePath();
  g.fill();
  g.fillStyle = '#F4B942';
  g.beginPath();
  g.moveTo(-18, -32);
  g.lineTo(-76, -64);
  g.lineTo(-32, 4);
  g.closePath();
  g.fill();
  g.beginPath();
  g.moveTo(18, -32);
  g.lineTo(76, -64);
  g.lineTo(32, 4);
  g.closePath();
  g.fill();
  g.fillStyle = '#4DE2D1';
  g.beginPath();
  g.arc(0, -14, 9, 0, Math.PI * 2);
  g.fill();
  g.restore();

  g.fillStyle = '#FFE49E';
  g.font = '900 22px Inter, system-ui, sans-serif';
  g.fillText('LANDER · SAFE ZONE', rover.landerX - 108, ly - 74);

  // Return-charge dashed golden arc back to Lander
  const ret = computeRoverReturnCost(rover);
  if (Math.abs(rover.roverX - rover.landerX) > 110) {
    g.save();
    g.strokeStyle = 'rgba(244, 185, 66, 0.85)';
    g.lineWidth = 3.5;
    g.setLineDash([8, 6]);
    const midX = (rover.roverX + rover.landerX) * 0.5;
    g.beginPath();
    g.moveTo(rover.roverX - 48, rover.roverY);
    g.quadraticCurveTo(midX, Math.min(rover.roverY, ly) - 54, rover.landerX + 42, ly + 18);
    g.stroke();
    g.restore();
    g.fillStyle = '#FFE49E';
    g.font = '900 18px Inter, system-ui, sans-serif';
    g.fillText(`RETURN: ${ret.backCost} CHARGE`, midX - 88, Math.min(rover.roverY, ly) - 50);
  }

  // Glowing Iridium Seam crystals
  const seamY = terrainHeightAt(rover.seamX, rover.seed);
  if (!rover.seamExtracted) {
    g.fillStyle = '#F4B942';
    [
      [0, 0, -12, -36, 10, -30],
      [14, 4, 8, -44, 26, -16],
      [-14, 2, -28, -24, -8, -12],
    ].forEach(([x0, y0, x1, y1, x2, y2]) => {
      g.beginPath();
      g.moveTo(rover.seamX + x0, seamY + y0);
      g.lineTo(rover.seamX + x1, seamY + y1);
      g.lineTo(rover.seamX + x2, seamY + y2);
      g.closePath();
      g.fill();
    });
  }

  // 6-Wheel Solar Rover + active cyan laser drill beam + sparks
  drawRoverVehicle(g, rover, seamY);

  // Clear floating status callout above rover
  if (rover.drilling || rover.seamExtracted) {
    g.fillStyle = '#4DE2D1';
    g.font = '900 24px Inter, system-ui, sans-serif';
    const txt = rover.seamExtracted ? `EXTRACTED · +${rover.seamValue} DATA` : `DRILLING · +${rover.seamValue} DATA`;
    g.fillText(txt, rover.roverX - 64, rover.roverY - 82);
  }
}
