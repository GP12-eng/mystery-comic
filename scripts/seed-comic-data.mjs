/**
 * Seed script: reads comics-manifest.json and reports any missing panels.
 * The actual comic panel data is embedded in puzzles.ts directly —
 * this script validates consistency between the manifest and puzzle data.
 *
 * Usage: node scripts/seed-comic-data.mjs
 */

import { readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

async function main() {
  const puzzlesModule = await import("../src/lib/puzzles.js");
  const puzzles = puzzlesModule.getAllPuzzles();

  let manifestPanels = [];
  try {
    const manifestPath = join(root, "public", "comics-manifest.json");
    manifestPanels = JSON.parse(readFileSync(manifestPath, "utf-8"));
  } catch {
    console.log("No manifest found. Run generate-comics.mjs first to create it.");
    manifestPanels = [];
  }

  const puzzlePanelIds = new Set();
  for (const puzzle of puzzles) {
    for (const panel of puzzle.comicPanels || []) {
      puzzlePanelIds.add(panel.id);
    }
  }

  const manifestPanelIds = new Set(manifestPanels.map((p) => p.panelId));

  // Check for panels in puzzles but not in manifest
  const missingFromManifest = [...puzzlePanelIds].filter((id) => !manifestPanelIds.has(id));
  if (missingFromManifest.length > 0) {
    console.log(`Panels in puzzles but missing from manifest (${missingFromManifest.length}):`);
    missingFromManifest.forEach((id) => console.log(`  - ${id}`));
  }

  // Check for panels in manifest but not in puzzles
  const missingFromPuzzles = [...manifestPanelIds].filter((id) => !puzzlePanelIds.has(id));
  if (missingFromPuzzles.length > 0) {
    console.log(`Panels in manifest but missing from puzzles (${missingFromPuzzles.length}):`);
    missingFromPuzzles.forEach((id) => console.log(`  - ${id}`));
  }

  if (missingFromManifest.length === 0 && missingFromPuzzles.length === 0) {
    console.log("All panels are consistent between puzzles.ts and comics-manifest.json.");
  }

  console.log(`\nSummary: ${puzzles.length} puzzles, ${puzzlePanelIds.size} panels in puzzles, ${manifestPanelIds.size} panels in manifest`);
}

main().catch(console.error);
