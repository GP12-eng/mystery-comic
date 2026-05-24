/**
 * Comic panel manifest generator.
 * Reads puzzles from puzzles.ts (via dynamic import) and generates
 * a comic manifest JSON with per-panel image URLs + local SVG fallbacks.
 *
 * Usage: node scripts/generate-comics.mjs
 * Output: public/comics-manifest.json
 */

import { writeFileSync, mkdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

// Character and theme definitions for prompt construction
const STYLES = {
  horror: "deep crimson horror, single harsh light from above, noir chiaroscuro, unsettling atmosphere",
  comedy: "amber dark comedy, warm theatrical spotlight, ironic glamour lighting",
  mystery: "violet noir mystery, venetian blind shadow patterns, detective noir atmosphere",
  scifi: "aurora teal sci-fi, cool rim light + warm key light, cosmic lighting",
  historical: "sepia gold historical, soft candlelight + window light, Rembrandt warmth",
};

const CHARACTERS = {
  knox: "tall slender man, silver-grey short ponytail, round gold-rimmed glasses, deep purple overcoat",
  jin: "short wiry man, messy black hair, sharp amber eyes, beige trench coat, magnifying glass",
  poe: "tall slender woman, black-and-crimson gown, semi-transparent veil over lower face, deep green eyes, pale long hair",
  az: "short round person, goggles on forehead, overalls with gadgets, blue-tipped curly hair, wildly expressive face",
};

// Build a Pollinations.ai URL for a comic panel
function buildUrl(slug, index, { description, characterId, isCover }) {
  const style = "2D animation, Amphibia cartoon style, clean expressive linework, flat cel-shaded colors, subtle gradient shadows";
  const basePrompt = `${style}, neo-noir dark cartoon aesthetic, ${description}`;
  const charPrompt = characterId ? `, featuring character: ${CHARACTERS[characterId] || ""}` : "";
  const sealPrompt = ", subtle small N wax seal mark in bottom corner, no text in image";
  const dims = isCover || index >= 5 ? "768x1024" : "768x768";

  const prompt = encodeURIComponent(`${basePrompt}${charPrompt}${sealPrompt}`);
  return `https://image.pollinations.ai/prompt/${prompt}?width=${dims.split("x")[0]}&height=${dims.split("x")[1]}&nologo=true`;
}

// Generate placeholder SVG for a panel
function generatePlaceholderSVG(slug, index, caption) {
  return `/images/comics/${slug}-panel-${index}.svg`;
}

async function main() {
  // Dynamic import of puzzles module
  const puzzlesModule = await import("../src/lib/puzzles.js");

  const puzzles = puzzlesModule.getAllPuzzles();
  const manifest = [];

  for (const puzzle of puzzles) {
    const panels = puzzle.comicPanels || [];

    for (const panel of panels) {
      manifest.push({
        puzzleId: puzzle.id,
        panelId: panel.id,
        type: panel.type,
        imageUrl: panel.imageUrl,
        localImage: panel.localImage,
        caption: panel.caption,
        characterId: panel.characterId || null,
        characterRole: panel.characterRole || null,
      });
    }
  }

  // Ensure output directory exists
  const publicDir = join(root, "public");
  mkdirSync(publicDir, { recursive: true });

  const outputPath = join(publicDir, "comics-manifest.json");
  writeFileSync(outputPath, JSON.stringify(manifest, null, 2));

  console.log(`Generated manifest with ${manifest.length} panels across ${puzzles.length} puzzles.`);
  console.log(`Output: ${outputPath}`);

  // Also generate placeholder SVG directory structure
  const comicsDir = join(publicDir, "images", "comics");
  mkdirSync(comicsDir, { recursive: true });

  // Write a simple placeholder for each panel
  for (const entry of manifest) {
    const svgPath = join(comicsDir, `${entry.panelId}.svg`);
    const accent = "#E8B86D"; // gold
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 768 ${entry.type === "cover" || entry.type === "reveal" ? 1024 : 768}">
  <rect width="100%" height="100%" fill="#12141F"/>
  <rect x="8" y="8" width="752" height="${entry.type === "cover" || entry.type === "reveal" ? 1008 : 752}" rx="12" fill="none" stroke="${accent}" stroke-width="2" stroke-dasharray="8 4" opacity="0.4"/>
  <circle cx="384" cy="${entry.type === "cover" || entry.type === "reveal" ? 512 : 384}" r="80" fill="none" stroke="${accent}" stroke-width="1" opacity="0.15"/>
  <text x="384" y="${entry.type === "cover" || entry.type === "reveal" ? 540 : 412}" text-anchor="middle" fill="${accent}" opacity="0.3" font-family="monospace" font-size="14">${entry.panelId}</text>
  <text x="384" y="${entry.type === "cover" || entry.type === "reveal" ? 560 : 432}" text-anchor="middle" fill="#9593A4" opacity="0.2" font-family="monospace" font-size="10">${entry.type.toUpperCase()}</text>
  <rect x="720" y="${entry.type === "cover" || entry.type === "reveal" ? 976 : 720}" width="32" height="32" rx="4" fill="none" stroke="${accent}" stroke-width="1" opacity="0.25"/>
  <text x="736" y="${entry.type === "cover" || entry.type === "reveal" ? 998 : 742}" text-anchor="middle" fill="${accent}" opacity="0.25" font-family="serif" font-size="18">N</text>
</svg>`;
    writeFileSync(svgPath, svg);
  }

  console.log(`Generated ${manifest.length} SVG placeholders in ${comicsDir}`);
}

main().catch(console.error);
