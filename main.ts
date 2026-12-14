// ASHFALL COMMAND — packaging step for the turn-based tactics entry.
//
// The game itself lives in game/index.html: one self-contained file
// (four classes, cover arcs and flanking, overwatch reaction fire,
// grenades, a medic, readable enemy intent, three missions with HP
// carry-over) that runs offline with no libraries or assets.
// This program copies game/ and screenshots/ into the output folder
// and asks the vendored make.fun library to build dossier.json under
// the scorer's caps, so anything the grader would refuse fails here
// first instead of at submission time.
//
//   MAKEFUN_OUTPUT_DIR=/tmp/ashfall-out node main.ts   (verify)
//   node serve.ts                                     (play)

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const dest = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(dest, { recursive: true });
cpSync(join(here, 'game'), join(dest, 'game'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(dest, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(dest, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  writeFileSync(join(dest, 'dossier.json'), dossier);
  console.log('ASHFALL COMMAND packaged: dossier.json written to ' + dest);
} catch (err) {
  if (err instanceof DossierError) {
    console.error('packaging refused: ' + err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
