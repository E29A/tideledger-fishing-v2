// Tideledger II — hand-in program.
//
// The game itself lives under game/ as plain static files and the four
// cover shots live under screenshots/. This program is only the courier:
// it carries both folders to the output directory the grader reads and
// asks the vendored dossier builder to describe what was carried, so the
// judges read exactly the bytes a player would load in a browser.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output, which is
// how the entry is rehearsed locally before it is ever submitted.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// The repository root is wherever this file sits, never the caller's cwd:
// the grader may launch the program from somewhere else entirely.
const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Gate numbers for this bounty, mirrored here so a hand-in that the scorer
// would refuse fails loudly on our own machine first instead.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
const DOSSIER_CEILING = 1572864;
const SHOT_FLOOR = 3;

function fail(message: string): never {
  console.error(`tideledger hand-in refused: ${message}`);
  process.exit(1);
}

// A quick manifest of the cover shots: names in judging order (the first
// by name is the cover), each one weighed against the per-image cap.
function auditScreenshots(dir: string): string[] {
  if (!existsSync(dir)) fail('screenshots/ is missing from the repository');
  const shots = readdirSync(dir)
    .filter((name) => /\.(png|jpe?g)$/i.test(name))
    .sort();
  if (shots.length < SHOT_FLOOR) {
    fail(`only ${shots.length} screenshot(s) found, the bounty wants at least ${SHOT_FLOOR}`);
  }
  if (shots.length > CAPS.screenshots.max) {
    fail(`${shots.length} screenshots found, the bounty allows at most ${CAPS.screenshots.max}`);
  }
  for (const name of shots) {
    const bytes = statSync(join(dir, name)).size;
    if (bytes > CAPS.screenshots.max_bytes) {
      fail(`${name} weighs ${bytes} bytes, over the ${CAPS.screenshots.max_bytes} per-shot cap`);
    }
    console.log(`  shot  ${name}  ${bytes} bytes`);
  }
  return shots;
}

// Count what is about to travel so the log line at the end can be checked
// against the folder a human opens afterwards.
function countTree(dir: string): { files: number; bytes: number } {
  let files = 0;
  let bytes = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      const inner = countTree(path);
      files += inner.files;
      bytes += inner.bytes;
    } else if (entry.isFile()) {
      files += 1;
      bytes += statSync(path).size;
    }
  }
  return { files, bytes };
}

console.log('~ Tideledger II ~');
console.log('72 species, 8 waters, one ledger. Handing the catch in.');

const gameDir = join(repoRoot, 'game');
const shotsDir = join(repoRoot, 'screenshots');

if (!existsSync(join(gameDir, 'index.html'))) {
  fail('game/index.html is missing, so there is no game to hand in');
}

const shots = auditScreenshots(shotsDir);
const cargo = countTree(gameDir);
console.log(`  game  ${cargo.files} file(s), ${cargo.bytes} bytes, cover shot ${shots[0]}`);

mkdirSync(outputDir, { recursive: true });
cpSync(gameDir, join(outputDir, 'game'), { recursive: true });
cpSync(shotsDir, join(outputDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(outputDir, CAPS);
if (dossier.length > DOSSIER_CEILING) {
  fail(`dossier weighs ${dossier.length} bytes, over the ${DOSSIER_CEILING} ceiling`);
}
writeFileSync(join(outputDir, 'dossier.json'), dossier);

console.log(`hand-in complete: dossier.json ${dossier.length} bytes -> ${outputDir}`);
console.log('the ledger is closed; may the judges bite.');
