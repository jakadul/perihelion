/**
 * Renders the Playable Surface Rover scene using procedural FBM-textured Solaris VI on the horizon,
 * multi-layer ice ridges, procedural terrain with rover tire tracks, volumetric cryo geyser mist,
 * glowing Iridium crystal bloom, landed Solar Cutter, Subsurface Core Radar, and advancing Eclipse Wall.
 */

import { computeRoverReturnCost, terrainHeightAt } from '../rover/surface-rover.js';
import { getBiomeProfile } from '../data/biomes.js';
import { drawRoverVehicle } from './rover-vehicle.js';
import { getPlanetSprite } from './planet-textures.js';
import { renderCryoWeather } from '../rover/cryo-weather.js';
import { renderSubsurfaceStrata } from './rover-strata.js';

export function renderRoverScene(g, width, height, rover, eclipseWall, weather = null) {
  const biome = getBiomeProfile(rover.biome);
  const sky = g.createLinearGradient(0, 74, 0, 560);
  sky.addColorStop(0, biome.sky[0]);
  sky.addColorStop(0.55, biome.sky[1]);
  sky.addColorStop(1, biome.sky[2]);
  g.fillStyle = sky;
  g.fillRect(0, 0, width, height);

  // Crisp alien night starfield
  let s = 19 + rover.seed * 7;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  for (let i = 0; i < 140; i++) {
    g.fillStyle = 'rgba(240, 248, 255, 0.80)';
    g.beginPath();
    g.arc(rnd() * 980, 82 + rnd() * 310, rnd() < 0.2 ? 2.2 : 1.1, 0, Math.PI * 2);
    g.fill();
  }

  // Towering procedural FBM-textured SOLARIS VI rising over horizon!
  const gx = 535;
  const gy = 315;
  const gr = 178;
  const sprite = getPlanetSprite('solaris-horizon', gr, 'gas-giant', rover.seed);
  g.drawImage(sprite.canvas, gx - sprite.size * 0.5, gy - sprite.size * 0.5);
  g.save();
  g.translate(gx, gy);
  g.rotate(-0.22);
  g.strokeStyle = 'rgba(255, 224, 150, 0.72)';
  g.lineWidth = 20;
  g.beginPath();
  g.ellipse(0, 0, 295, 62, 0, 0, Math.PI);
  g.stroke();
  g.strokeStyle = 'rgba(77, 226, 209, 0.35)';
  g.lineWidth = 5;
  g.beginPath();
  g.ellipse(0, 0, 255, 52, 0, 0, Math.PI);
  g.stroke();
  g.restore();

  // Layered distant ice canyon silhouettes
  g.fillStyle = 'rgba(18, 42, 68, 0.82)';
  g.beginPath();
  g.moveTo(0, 505);
  g.lineTo(135, 370);
  g.lineTo(310, 468);
  g.lineTo(540, 345);
  g.lineTo(790, 455);
  g.lineTo(1010, 355);
  g.lineTo(1280, 445);
  g.lineTo(1280, 700);
  g.lineTo(0, 700);
  g.closePath();
  g.fill();

  g.fillStyle = biome.ridge;
  g.beginPath();
  g.moveTo(0, 525);
  g.lineTo(220, 425);
  g.lineTo(410, 495);
  g.lineTo(660, 385);
  g.lineTo(900, 490);
  g.lineTo(1140, 405);
  g.lineTo(1280, 470);
  g.lineTo(1280, 700);
  g.lineTo(0, 700);
  g.closePath();
  g.fill();

  // Procedural foreground cryo terrain curve with specular rim highlight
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

  // Sunlit snow-crust rim highlight + rover tire tracks from Lander to Rover
  g.strokeStyle = 'rgba(232, 255, 255, 0.55)';
  g.lineWidth = 3;
  g.beginPath();
  for (let x = 0; x <= 985; x += 20) {
    const y = terrainHeightAt(x, rover.seed);
    if (x === 0) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.stroke();

  g.save();
  g.strokeStyle = 'rgba(15, 38, 62, 0.45)';
  g.lineWidth = 4;
  g.setLineDash([7, 5]);
  g.beginPath();
  const minX = Math.min(rover.landerX + 20, rover.roverX);
  const maxX = Math.max(rover.landerX + 20, rover.roverX);
  for (let x = minX; x <= maxX; x += 14) {
    const y = terrainHeightAt(x, rover.seed) + 10;
    if (x === minX) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.stroke();
  g.restore();

  // Volumetric pulsing Cryo Geyser plume with mist glow
  const gBaseY = terrainHeightAt(rover.geyserX, rover.seed) + 4;
  const plumeH = 310 + Math.sin(rover.geyserPhase) * 34;
  const gp = g.createLinearGradient(rover.geyserX, gBaseY, rover.geyserX, gBaseY - plumeH);
  gp.addColorStop(0, 'rgba(180, 255, 255, 0.96)');
  gp.addColorStop(0.45, 'rgba(110, 238, 255, 0.55)');
  gp.addColorStop(1, 'rgba(130, 250, 255, 0)');
  g.fillStyle = gp;
  g.beginPath();
  g.moveTo(rover.geyserX - 18, gBaseY);
  g.lineTo(rover.geyserX - 64, gBaseY - plumeH);
  g.lineTo(rover.geyserX + 64, gBaseY - plumeH);
  g.lineTo(rover.geyserX + 18, gBaseY);
  g.closePath();
  g.fill();

  // Advancing Dark Eclipse Wall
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

  // Landed Golden Solar Cutter Safe Zone (detailed shaded hull, folded ribbed foil wings, hydraulic legs)
  const groundLanderY = terrainHeightAt(rover.landerX, rover.seed);
  const ly = groundLanderY - 40;
  g.save();
  // Ground cast shadow under lander
  g.fillStyle = 'rgba(4, 12, 24, 0.55)';
  g.beginPath();
  g.ellipse(rover.landerX, groundLanderY + 8, 58, 10, 0, 0, Math.PI * 2);
  g.fill();

  g.translate(rover.landerX, ly);
  // Warm landing beacon halo
  const beacon = g.createRadialGradient(0, -64, 2, 0, -64, 34);
  beacon.addColorStop(0, 'rgba(77, 226, 209, 0.85)');
  beacon.addColorStop(1, 'rgba(77, 226, 209, 0)');
  g.fillStyle = beacon;
  g.beginPath();
  g.arc(0, -64, 34, 0, Math.PI * 2);
  g.fill();

  // Articulated hydraulic landing struts + footpads
  g.strokeStyle = '#94A3B8';
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(-22, 16);
  g.lineTo(-44, 46);
  g.moveTo(22, 16);
  g.lineTo(44, 46);
  g.moveTo(0, 18);
  g.lineTo(0, 44);
  g.stroke();
  g.strokeStyle = '#F4B942';
  g.lineWidth = 2.2;
  g.beginPath();
  g.moveTo(-16, 22);
  g.lineTo(-34, 36);
  g.moveTo(16, 22);
  g.lineTo(34, 36);
  g.stroke();
  // Footpads
  g.fillStyle = '#CBD5E1';
  [-44, 0, 44].forEach((fx) => {
    g.fillRect(fx - 10, 43, 20, 5);
  });

  // Folded ribbed golden-foil photonic sails (sunlit left, shaded right)
  const leftSail = g.createLinearGradient(-84, -74, -18, 8);
  leftSail.addColorStop(0, '#FFF8D6');
  leftSail.addColorStop(0.5, '#F4B942');
  leftSail.addColorStop(1, '#B45309');
  g.fillStyle = leftSail;
  g.strokeStyle = '#FFF8DC';
  g.lineWidth = 1.8;
  g.beginPath();
  g.moveTo(-16, -34);
  g.lineTo(-82, -68);
  g.lineTo(-68, -28);
  g.lineTo(-28, 6);
  g.closePath();
  g.fill();
  g.stroke();

  const rightSail = g.createLinearGradient(18, -74, 84, 8);
  rightSail.addColorStop(0, '#E09A2B');
  rightSail.addColorStop(0.6, '#92400E');
  rightSail.addColorStop(1, '#451A03');
  g.fillStyle = rightSail;
  g.strokeStyle = 'rgba(255, 228, 160, 0.72)';
  g.beginPath();
  g.moveTo(16, -34);
  g.lineTo(82, -68);
  g.lineTo(68, -28);
  g.lineTo(28, 6);
  g.closePath();
  g.fill();
  g.stroke();

  // Foil structural ribs on wings
  g.strokeStyle = 'rgba(255, 248, 214, 0.45)';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(-20, -24);
  g.lineTo(-76, -52);
  g.moveTo(20, -24);
  g.lineTo(76, -52);
  g.stroke();

  // Engine bell nozzle
  g.fillStyle = '#334155';
  g.beginPath();
  g.moveTo(-14, 20);
  g.lineTo(14, 20);
  g.lineTo(18, 30);
  g.lineTo(-18, 30);
  g.closePath();
  g.fill();

  // Shaded ceramic-titanium tapered cutter fuselage (sunlit left, indigo shadow right)
  const hullGrad = g.createLinearGradient(-28, -20, 28, 12);
  hullGrad.addColorStop(0, '#FFFDF5');
  hullGrad.addColorStop(0.52, '#E8DFC8');
  hullGrad.addColorStop(0.75, '#64748B');
  hullGrad.addColorStop(1, '#1E293B');
  g.fillStyle = hullGrad;
  g.strokeStyle = '#FFF8DC';
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(0, -64);
  g.lineTo(18, -32);
  g.lineTo(28, 18);
  g.lineTo(-28, 18);
  g.lineTo(-18, -32);
  g.closePath();
  g.fill();
  g.stroke();

  // Panel trim + illuminated cyan bridge viewport
  g.strokeStyle = 'rgba(15, 23, 42, 0.45)';
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(-22, 0);
  g.lineTo(22, 0);
  g.stroke();
  g.fillStyle = '#4DE2D1';
  g.beginPath();
  g.ellipse(0, -22, 9.5, 6.5, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#FFFFFF';
  g.beginPath();
  g.arc(-3, -24, 2.5, 0, Math.PI * 2);
  g.fill();
  g.restore();

  g.save();
  g.shadowColor = 'rgba(2, 5, 14, 0.95)';
  g.shadowBlur = 10;
  g.fillStyle = '#FFE49E';
  g.font = '900 21px Inter, system-ui, sans-serif';
  g.fillText('LANDER · SAFE ZONE', rover.landerX - 102, ly - 88);
  g.restore();

  // Dashed Return-Charge Arc
  const ret = computeRoverReturnCost(rover);
  if (Math.abs(rover.roverX - rover.landerX) > 110) {
    g.save();
    g.strokeStyle = 'rgba(244, 185, 66, 0.85)';
    g.lineWidth = 3.2;
    g.setLineDash([8, 6]);
    const midX = (rover.roverX + rover.landerX) * 0.5;
    g.beginPath();
    g.moveTo(rover.roverX - 52, rover.roverY - 2);
    g.quadraticCurveTo(midX, Math.min(rover.roverY, ly) - 48, rover.landerX + 46, ly + 18);
    g.stroke();
    g.setLineDash([]);
    g.shadowColor = 'rgba(2, 5, 14, 0.95)';
    g.shadowBlur = 8;
    g.fillStyle = '#FFE49E';
    g.font = '900 17.5px Inter, system-ui, sans-serif';
    g.fillText(`RETURN: ${ret.backCost} CHARGE`, midX - 88, Math.min(rover.roverY, ly) - 42);
    g.restore();
  }

  // Faceted glowing Iridium Seam crystals with warm golden light bloom
  const seamY = terrainHeightAt(rover.seamX, rover.seed);
  if (!rover.seamExtracted) {
    const bloom = g.createRadialGradient(rover.seamX, seamY - 16, 4, rover.seamX, seamY - 16, 76);
    bloom.addColorStop(0, 'rgba(255, 240, 170, 0.92)');
    bloom.addColorStop(0.45, 'rgba(244, 185, 66, 0.45)');
    bloom.addColorStop(1, 'rgba(244, 185, 66, 0)');
    g.fillStyle = bloom;
    g.beginPath();
    g.arc(rover.seamX, seamY - 16, 76, 0, Math.PI * 2);
    g.fill();

    // Multi-faceted crystalline cluster (lit gold & dark amber faces)
    const shards = [
      { pts: [[-10, 4], [-26, -26], [-12, -32], [2, 4]], col: '#F59E0B' },
      { pts: [[-2, 4], [-10, -44], [6, -38], [10, 4]], col: '#FFE8A3' },
      { pts: [[2, 4], [6, -38], [14, -34], [10, 4]], col: '#D97706' },
      { pts: [[8, 6], [14, -48], [28, -22], [18, 6]], col: '#FCD34D' },
      { pts: [[18, 6], [28, -22], [32, -12], [24, 6]], col: '#B45309' },
    ];
    for (const sh of shards) {
      g.fillStyle = sh.col;
      g.beginPath();
      sh.pts.forEach(([ox, oy], idx) => (idx === 0 ? g.moveTo(rover.seamX + ox, seamY + oy) : g.lineTo(rover.seamX + ox, seamY + oy)));
      g.closePath();
      g.fill();
    }
  }

  drawRoverVehicle(g, rover, seamY);

  if (weather) renderCryoWeather(g, weather);
  renderSubsurfaceStrata(g, rover);

  if (rover.drilling || rover.seamExtracted) {
    g.fillStyle = '#4DE2D1';
    g.font = '900 24px Inter, system-ui, sans-serif';
    const txt = rover.seamExtracted ? `EXTRACTED · +${rover.seamValue} DATA` : `DRILLING · +${rover.seamValue} DATA`;
    g.fillText(txt, rover.roverX - 64, rover.roverY - 82);
  }
}
