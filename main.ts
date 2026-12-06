// main.ts — hands this entry in (Node 22, standard library only).
// The game is this directory's game/ folder: plain static files a desktop
// browser loads offline (game/index.html and its ES modules, no library
// and no network request). This program copies game/ and screenshots/ from
// beside this file to /output and writes /output/dossier.json, the summary
// the judge reads, with the vendored make.fun library.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB of game
// files, in all, or a path under game/ over 1000 bytes: game/ counts beside /output's own 1000-entry cap, its
// screenshots/ and dossier.json).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(
    join(out, 'dossier.json'),
    buildDossier(out, caps),
  );
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; print every one, each path with the cap it is over, and exit 1. The
  // grader keeps a run's output from you, so a local run (above) is where you read this before you submit.
  console.error(refusalReport(out, 'game', caps, err));
  process.exitCode = 1;
}

// ---- dossier refusals: this block is the same in every make.fun
// entry, because every entry is refused the same way. It walks the
// output again and lists each file over a cap, so the maker sees all of
// them in one run instead of one at a time.

function refusalReport(root: string, gameDir: string, caps: DossierCaps, first: DossierError): string {
  const lines = [`dossier refused: ${first.message}`];
  const walk = (dir: string, prefix: string): void => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      const rel = prefix ? `${prefix}/${name}` : name;
      const st = lstatSync(path);
      if (st.isDirectory()) walk(path, rel);
      else if (st.isFile()) {
        if (rel === 'game/index.html' && st.size > INDEX_HTML_MAX_BYTES) {
          lines.push(`  ${rel}: ${st.size} bytes, over the ${INDEX_HTML_MAX_BYTES}-byte index.html cap`);
        }
        const bytes = Buffer.byteLength(rel, 'utf8');
        if (rel.startsWith(`${gameDir}/`) && bytes > GAME_PATH_MAX_BYTES) {
          lines.push(`  ${rel}: path is ${bytes} bytes, over the ${GAME_PATH_MAX_BYTES}-byte game path cap`);
        }
      }
    }
  };
  walk(join(root, gameDir), gameDir);
  const shotDir = join(root, 'screenshots');
  if (existsSync(shotDir)) {
    for (const name of readdirSync(shotDir)) {
      const path = join(shotDir, name);
      const st = lstatSync(path);
      if (st.isFile() && st.size > caps.screenshots.max_bytes) {
        lines.push(`  screenshots/${name}: ${st.size} bytes, over the ${caps.screenshots.max_bytes}-byte screenshot cap`);
      }
    }
  }
  const dossierPath = join(root, 'dossier.json');
  if (existsSync(dossierPath)) {
    const st = lstatSync(dossierPath);
    if (st.size > DOSSIER_MAX_BYTES) {
      lines.push(`  dossier.json: ${st.size} bytes, over the ${DOSSIER_MAX_BYTES}-byte dossier cap`);
    }
  }
  const shotCount = existsSync(shotDir) ? readdirSync(shotDir).filter((n) => !n.startsWith('.')).length : 0;
  if (shotCount > DOSSIER_MAX_IMAGES) {
    lines.push(`  screenshots/: ${shotCount} files, over the ${DOSSIER_MAX_IMAGES}-screenshot cap`);
  }
  return lines.join('\n');
}
