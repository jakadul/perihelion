/**
 * Procedural offscreen spherical-projected FBM planet texture generator.
 * Synthesizes turbulent banded storm giants, fractured cryo moons, volcanic lava worlds,
 * and oceanic cloud decks with directional solar lighting and Fresnel atmospheric rim scatter.
 */

const TEXTURE_CACHE = new Map();

function hash2(ix, iy, seed) {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function valueNoise(x, y, seed) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy, seed);
  const b = hash2(ix + 1, iy, seed);
  const c = hash2(ix, iy + 1, seed);
  const d = hash2(ix + 1, iy + 1, seed);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x, y, seed, octaves = 4) {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    val += amp * valueNoise(x * freq, y * freq, seed + i * 31);
    freq *= 2.04;
    amp *= 0.5;
  }
  return val;
}

function mixRgb(c1, c2, t) {
  const k = Math.max(0, Math.min(1, t));
  return [
    c1[0] + (c2[0] - c1[0]) * k,
    c1[1] + (c2[1] - c1[1]) * k,
    c1[2] + (c2[2] - c1[2]) * k,
  ];
}

export function getPlanetSprite(id, radius, biome, seed = 1) {
  const key = `${id}-${Math.round(radius)}-${biome}-${seed}`;
  if (TEXTURE_CACHE.has(key)) return TEXTURE_CACHE.get(key);

  const pad = 12;
  const size = Math.ceil(radius * 2 + pad * 2);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);
  const data = img.data;
  const cx = size * 0.5;
  const cy = size * 0.5;

  // Directional solar illumination coming from left-front (-0.82, -0.18, 0.54)
  const lx = -0.82;
  const ly = -0.18;
  const lz = 0.54;

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const nx = (px - cx) / radius;
      const ny = (py - cy) / radius;
      const r2 = nx * nx + ny * ny;
      if (r2 > 1.0) continue;

      const nz = Math.sqrt(Math.max(0, 1 - r2));
      // Spherical longitude/latitude coordinates
      const lon = Math.atan2(nx, nz);
      const lat = Math.asin(Math.max(-1, Math.min(1, ny)));
      const diff = Math.max(0, nx * lx + ny * ly + nz * lz);
      const shade = 0.09 + 0.91 * Math.pow(diff, 0.85);
      const fresnel = Math.pow(1 - nz, 3.0);

      let rgb = [180, 190, 210];
      let emissive = [0, 0, 0];

      if (biome === 'gas-giant') {
        const warp = fbm(lon * 2.1 + 4, lat * 4.2 + 2, seed + 11, 4);
        const bandPhase = lat * 9.5 + (warp - 0.5) * 2.8;
        const band = 0.5 + 0.5 * Math.sin(bandPhase);
        const fine = fbm(lon * 5.2, lat * 12.0 + warp * 2, seed + 29, 3);
        const cWarm = mixRgb([252, 232, 178], [224, 146, 68], band);
        const cCool = mixRgb([56, 134, 152], [24, 62, 92], fine);
        rgb = mixRgb(cWarm, cCool, Math.max(0, Math.min(1, (Math.abs(ny) * 0.72 + (1 - band) * 0.42))));
        // Great Amber Anticyclone Storm Eye
        const eyeDist = Math.hypot((nx + 0.24) * 1.1, (ny - 0.16) * 2.2);
        if (eyeDist < 0.28) {
          const eMix = Math.pow(1 - eyeDist / 0.28, 1.4);
          rgb = mixRgb(rgb, [255, 224, 162], eMix * 0.78);
        }
        // Golden sunlit Fresnel atmosphere glow
        const rim = fresnel * (0.28 + 0.72 * diff);
        emissive = [255 * rim * 0.52, 205 * rim * 0.45, 130 * rim * 0.32];
      } else if (biome === 'ice') {
        const crust = fbm(lon * 3.8 + 1, lat * 3.8 + 1, seed + 71, 4);
        const ridge = Math.abs(fbm(lon * 8.5, lat * 8.5, seed + 97, 3) - 0.5);
        const crack = ridge < 0.045 ? (1 - ridge / 0.045) : 0;
        rgb = mixRgb([224, 250, 255], [76, 178, 202], crust);
        rgb = mixRgb(rgb, [26, 78, 122], crack * 0.78);
        // Specular ice sheen
        const spec = Math.pow(Math.max(0, nz * 0.72 - nx * 0.65), 14) * diff;
        emissive = [150 * fresnel * diff + 180 * spec, 240 * fresnel * diff + 210 * spec, 255 * fresnel + 220 * spec];
      } else if (biome === 'volcanic') {
        const rock = fbm(lon * 4.5, lat * 4.5, seed + 131, 4);
        const rift = Math.abs(fbm(lon * 6.2 + 2, lat * 6.2, seed + 157, 3) - 0.5);
        rgb = mixRgb([196, 86, 56], [52, 22, 32], rock);
        if (rift < 0.036) {
          const glow = 1 - rift / 0.036;
          emissive = [255 * glow * 0.95, 140 * glow * 0.75, 42 * glow * 0.4];
        }
        const rim = fresnel * diff;
        emissive[0] += 235 * rim * 0.35;
        emissive[1] += 135 * rim * 0.25;
      } else {
        const sea = fbm(lon * 4.0, lat * 4.0, seed + 193, 4);
        const cloud = fbm(lon * 5.5 + 3, lat * 5.5, seed + 211, 3);
        rgb = mixRgb([16, 168, 124], [8, 72, 68], sea);
        if (cloud > 0.57) rgb = mixRgb(rgb, [224, 255, 244], (cloud - 0.57) * 2.1);
        const rim = fresnel * diff;
        emissive = [90 * rim, 235 * rim * 0.65, 190 * rim * 0.55];
      }

      const off = (py * size + px) * 4;
      data[off] = Math.min(255, Math.round(rgb[0] * shade + emissive[0]));
      data[off + 1] = Math.min(255, Math.round(rgb[1] * shade + emissive[1]));
      data[off + 2] = Math.min(255, Math.round(rgb[2] * shade + emissive[2]));
      data[off + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  TEXTURE_CACHE.set(key, { canvas, size, pad });
  return { canvas, size, pad };
}
