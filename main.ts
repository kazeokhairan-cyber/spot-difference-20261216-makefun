// main.ts — hands Lantern Row in to make.fun: copies game/ and
// screenshots/ from this repository into the output directory and writes
// dossier.json with the kit's buildDossier. Deterministic by construction:
// sorted traversal, no timestamps, no randomness, no network.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// The caps this bounty grades with (see RULES.txt): 160 KiB of dossier
// text, at most 4 screenshots of at most 256 KiB each.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function copyTree(from: string, to: string): number {
  let copied = 0;
  mkdirSync(to, { recursive: true });
  for (const entry of readdirSync(from, { withFileTypes: true }).sort((a, b) =>
    a.name < b.name ? -1 : a.name > b.name ? 1 : 0)) {
    const src = join(from, entry.name);
    const dst = join(to, entry.name);
    if (entry.isDirectory()) copied += copyTree(src, dst);
    else if (entry.isFile()) { cpSync(src, dst); copied += 1; }
  }
  return copied;
}

function main(): void {
  for (const needed of ["game/index.html", "screenshots"]) {
    if (!existsSync(join(repoRoot, needed))) {
      throw new Error("main.ts: missing " + needed + " in the repository");
    }
  }
  mkdirSync(outputDir, { recursive: true });
  // Start from a clean slate so a re-run writes exactly the same bytes.
  for (const stale of ["game", "screenshots", "dossier.json"]) {
    rmSync(join(outputDir, stale), { recursive: true, force: true });
  }
  const gameFiles = copyTree(join(repoRoot, "game"), join(outputDir, "game"));
  const shots = copyTree(join(repoRoot, "screenshots"), join(outputDir, "screenshots"));
  if (shots < 3 || shots > CAPS.screenshots.max) {
    throw new Error("main.ts: expected 3-4 screenshots, copied " + shots);
  }
  const dossier = buildDossier(outputDir, CAPS);
  writeFileSync(join(outputDir, "dossier.json"), dossier);
  console.log(
    "Lantern Row handed in: " + gameFiles + " game files, " + shots +
    " screenshots, dossier.json " + dossier.length + " bytes -> " + outputDir);
}

main();
