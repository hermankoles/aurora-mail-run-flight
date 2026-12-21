// SPDX-License-Identifier: MIT
// Aurora Mail Run hand-in: copy game/ and screenshots/ into the output
// directory and write the dossier the grader rebuilds byte for byte.
import { cpSync, mkdirSync, writeFileSync, chmodSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || "/output";

function loosen(dir: string): void {
  chmodSync(dir, 0o755);
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) loosen(path);
    else chmodSync(path, 0o644);
  }
}

for (const part of ["game", "screenshots"]) {
  const dest = join(out, part);
  mkdirSync(dest, { recursive: true });
  cpSync(join(here, part), dest, { recursive: true });
  loosen(dest);
}

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000
});
const dossierPath = join(out, "dossier.json");
writeFileSync(dossierPath, dossier);
chmodSync(dossierPath, 0o644);
console.log(`Aurora Mail Run handed in: game + screenshots copied, dossier ${dossier.length} bytes`);
