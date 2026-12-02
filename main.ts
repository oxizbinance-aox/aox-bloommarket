// Bloommarket hand-in program (Node 22, standard library only).
// Copies this repo's game/ and screenshots/ beside this file into /output
// (or $MAKEFUN_OUTPUT_DIR outside the grader) and writes /output/dossier.json
// with buildDossier from the vendored make.fun library, exactly the shape the
// gate expects. Both runs must write the same bytes, so nothing here depends
// on the clock, the cwd, or the environment: every path resolves from this
// file's own location via import.meta.url.
//
// Run it locally first:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";
import type { DossierCaps } from "./vendor/makefun-game.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The gate's own caps for a game entry: text budget for the dossier, at most
// 4 screenshots of at most 256 KiB each, at most 993 files / 48 MiB under
// game/, no game/ path over 1000 bytes. buildDossier refuses anything over
// them, and the grader keeps a run's output, so check locally before submit.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, "game"), join(outDir, "game"), { recursive: true });
mkdirSync(join(outDir, "screenshots"), { recursive: true });
if (existsSync(join(repoRoot, "screenshots"))) {
  cpSync(join(repoRoot, "screenshots"), join(outDir, "screenshots"), {
    recursive: true,
  });
}

try {
  writeFileSync(join(outDir, "dossier.json"), buildDossier(outDir, caps));
} catch (err) {
  console.error(
    `main.ts: no dossier.json written: ${err instanceof Error ? err.message : String(err)}`,
  );
  process.exitCode = 1;
}

// A one-line receipt on stdout, so a local run shows what it handed in:
// how many files the game holds, and the dossier's own size. It prints
// nothing the grader needs and changes no byte of /output.
function countFiles(dir) {
  let n = 0;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    n += e.isDirectory() ? countFiles(join(dir, e.name)) : 1;
  }
  return n;
}
if (process.exitCode !== 1) {
  const shots = readdirSync(join(outDir, "screenshots")).filter(
    (f) => !f.startsWith("."),
  ).length;
  console.log(
    `main.ts: handed in ${countFiles(join(outDir, "game"))} game files, ${shots} screenshots, ` +
      `dossier.json ${statSync(join(outDir, "dossier.json")).size} bytes`,
  );
}
