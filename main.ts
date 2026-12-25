// Emberfall Vale v2 — hand-in program (Node 22, standard library only).
// Copies game/ and screenshots/ into /output (MAKEFUN_OUTPUT_DIR locally)
// and writes dossier.json through the kit library in vendor/.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError } from "./vendor/makefun-game.ts";

const root = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outDir, { recursive: true });
cpSync(join(root, "game"), join(outDir, "game"), { recursive: true });
if (existsSync(join(root, "screenshots"))) {
  cpSync(join(root, "screenshots"), join(outDir, "screenshots"), { recursive: true });
}

try {
  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  writeFileSync(join(outDir, "dossier.json"), dossier);
  console.log(`dossier.json: ${dossier.length} bytes -> ${outDir}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`no dossier written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
