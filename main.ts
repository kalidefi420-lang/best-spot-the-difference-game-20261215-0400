// Same Place, Ten Minutes Later — hand-in program (Node 22, stdlib only).
// Copies game/ and screenshots/ beside this file into /output (or
// MAKEFUN_OUTPUT_DIR outside the grader) and writes dossier.json with
// the vendored make.fun library. The game is static files under game/:
// 12 places x 48 variants = 576 scenes, 5,760 differences, 12 time
// tricks, boss reserves that spawn at half (IT CHANGED AGAIN), atlas,
// daily, endless and ascension 0-10, offline with mouse + keyboard.
// Every counted difference is pixel-proven to change the picture.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Caps diffed against THIS kit's starter/main.ts (best-spot-the-
// difference-game-20261215-0400): text 163840, shots 4 x 262144, game
// 993 files / 48 MiB, path 1000. The gate rebuilds the dossier with
// these exact caps and compares byte-for-byte, so no constant may drift.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
console.log('dossier.json written');
