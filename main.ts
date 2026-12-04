// Saujana: Nusa Kala — make.fun hand-in program.
// Node 22 standard library only. The grader provides /output; locally MAKEFUN_OUTPUT_DIR
// is the same writable directory. This program copies only the public static game and the
// real browser captures, then asks the competition library to write the exact dossier.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const repositoryRoot = fileURLToPath(new URL('.', import.meta.url));
const outputRoot = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const dossierCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyDeliverableTree(): void {
  mkdirSync(outputRoot, { recursive: true });
  cpSync(join(repositoryRoot, 'game'), join(outputRoot, 'game'), {
    recursive: true,
    force: true,
  });
  mkdirSync(join(outputRoot, 'screenshots'), { recursive: true });
  if (existsSync(join(repositoryRoot, 'screenshots'))) {
    cpSync(join(repositoryRoot, 'screenshots'), join(outputRoot, 'screenshots'), {
      recursive: true,
      force: true,
    });
  }
}

try {
  copyDeliverableTree();
  writeFileSync(join(outputRoot, 'dossier.json'), buildDossier(outputRoot, dossierCaps));
  console.log(`Saujana deliverable written to ${outputRoot}`);
} catch (error) {
  if (error instanceof DossierError) {
    console.error(`dossier refused: ${error.message}`);
    process.exitCode = 1;
  } else {
    throw error;
  }
}
