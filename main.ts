// main.ts — hands Letter Market in. It copies game/ and screenshots/
// from this repository into the output directory and writes
// dossier.json there with buildDossier from vendor/makefun-game.ts,
// the dossier house's library. It runs on Node 22 with only the
// standard library, no network, and finishes well inside 10 seconds.

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

// The dossier house's caps for this bounty, from the kit's gate:
// 160 KiB of source text, at most 4 screenshots of at most 256 KiB,
// game/ at most 993 entries and 48 MiB, paths at most 1000 bytes.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function repoRoot(): string {
  return dirname(fileURLToPath(import.meta.url));
}

function outputDir(): string {
  const env = process.env.MAKEFUN_OUTPUT_DIR;
  if (env && env.length > 0) return env;
  return "/output";
}

// Clear the output directory's contents, never the directory itself:
// in the grader /output is a mount point, and removing it fails.
function clearOutputContents(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

// make.fun reads the handed-in files as a different user than the one
// this program runs as, so every file leaves here world-readable and
// every directory world-traversable, whatever the caller's umask is.
function fixOutputPermissions(dir: string): void {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) {
      chmodSync(path, 0o755);
      fixOutputPermissions(path);
    } else {
      chmodSync(path, 0o644);
    }
  }
}

function main(): void {
  const root = repoRoot();
  const out = outputDir();
  const gameDir = join(root, "game");
  const shotsDir = join(root, "screenshots");
  if (!existsSync(gameDir)) throw new Error(`main.ts: no game/ directory in ${root}`);
  if (!existsSync(shotsDir)) throw new Error(`main.ts: no screenshots/ directory in ${root}`);

  clearOutputContents(out);
  cpSync(gameDir, join(out, "game"), { recursive: true });
  cpSync(shotsDir, join(out, "screenshots"), { recursive: true });

  // The gate needs game/index.html at the root of the handed-in game/;
  // fail loudly here, while the run can still say so, rather than
  // handing in a dossier for a game with no front door.
  if (!existsSync(join(out, "game", "index.html"))) {
    throw new Error("main.ts: game/index.html missing after copy");
  }

  const dossier = buildDossier(out, DOSSIER_CAPS);
  if (dossier.length > 1572864) {
    throw new Error(`main.ts: dossier.json is ${dossier.length} bytes, over the 1.5 MiB gate cap`);
  }
  writeFileSync(join(out, "dossier.json"), dossier);
  fixOutputPermissions(out);

  const shotCount = readdirSync(shotsDir).filter((name) => !name.startsWith(".")).length;
  console.log(
    `Letter Market handed in: game/ + ${shotCount} screenshots + dossier.json (${dossier.length} bytes) -> ${out}`,
  );
}

main();
