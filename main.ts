// PERIHELION dossier builder for best-space-exploration-game-20261204-1200 (Node 22+, stdlib only).
// Copies the offline static game/ directory and 4 live screenshots/ into MAKEFUN_OUTPUT_DIR (or /output),
// verifies the required game/index.html and screenshots exist, and writes canonical dossier.json via vendor/makefun-game.ts.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const ROOT_DIR = fileURLToPath(new URL('.', import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const PERIHELION_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyDirectoryClean(src: string, dest: string): void {
  mkdirSync(dest, { recursive: true });
  if (existsSync(src)) {
    cpSync(src, dest, { recursive: true });
  }
}

function summarizeScreenshots(shotsDir: string): string[] {
  if (!existsSync(shotsDir)) return [];
  return readdirSync(shotsDir)
    .filter((name) => !name.startsWith('.') && statSync(join(shotsDir, name)).isFile())
    .sort()
    .map((name) => `${name} (${Math.round(statSync(join(shotsDir, name)).size / 1024)} KiB)`);
}

function buildPerihelionEntry(): void {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  copyDirectoryClean(join(ROOT_DIR, 'game'), join(OUTPUT_DIR, 'game'));
  copyDirectoryClean(join(ROOT_DIR, 'screenshots'), join(OUTPUT_DIR, 'screenshots'));

  const indexFile = join(OUTPUT_DIR, 'game', 'index.html');
  if (!existsSync(indexFile)) {
    console.error('PERIHELION: missing game/index.html in staged output');
    process.exitCode = 1;
    return;
  }

  try {
    const dossierBytes = buildDossier(OUTPUT_DIR, PERIHELION_CAPS);
    const outDossier = join(OUTPUT_DIR, 'dossier.json');
    writeFileSync(outDossier, dossierBytes);
    const shots = summarizeScreenshots(join(OUTPUT_DIR, 'screenshots'));
    console.log(`PERIHELION dossier built -> ${outDossier} (${shots.length} shots: ${shots.join(', ')})`);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`PERIHELION dossier refused (${err.limit ?? 'rule'}): ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
}

buildPerihelionEntry();
