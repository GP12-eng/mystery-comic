import { PuzzleTheme } from "./puzzles";

// ── Per-theme color definitions ──
export const THEME_STYLES: Record<PuzzleTheme, { accent: string; bg: string; lighting: string; moodLabel: string }> = {
  horror: {
    accent: "#8B0000",
    bg: "#1a0008",
    lighting:
      "single harsh light source from above, deep black shadows, noir chiaroscuro, unsettling atmosphere",
    moodLabel: "deep crimson horror",
  },
  comedy: {
    accent: "#D4A04A",
    bg: "#1a1000",
    lighting:
      "warm theatrical spotlight, ironic glamour lighting, stage-lit composition",
    moodLabel: "amber dark comedy",
  },
  mystery: {
    accent: "#5B4FCF",
    bg: "#00081a",
    lighting:
      "venetian blind shadow patterns, detective noir lighting, smoke-filled atmosphere",
    moodLabel: "violet noir mystery",
  },
  scifi: {
    accent: "#2DD4BF",
    bg: "#000a1a",
    lighting:
      "cool rim light + warm key light, dual-source cosmic lighting, sterile yet dramatic",
    moodLabel: "aurora teal sci-fi",
  },
  historical: {
    accent: "#8B6914",
    bg: "#1a0e00",
    lighting:
      "soft candlelight + window light, Rembrandt lighting, aged parchment warmth",
    moodLabel: "sepia gold historical",
  },
};

// ── Amphibia-inspired 2D cartoon panel prompt template ──
export function buildComicPanelPrompt(params: {
  theme: PuzzleTheme;
  sceneDescription: string;
  panelType: "cover" | "clue" | "reveal";
  characters?: string;
  characterRoles?: string;
}): string {
  const style = THEME_STYLES[params.theme];
  const parts = [
    "2D animation style illustration",
    "in the style of Amphibia cartoon, clean expressive linework, flat cel-shaded colors, subtle gradient shadows",
    `neo-noir dark cartoon aesthetic, ${style.moodLabel} mood`,
    style.lighting,
    params.sceneDescription,
    "cartoon proportions, expressive poses, dramatic composition",
    "dark atmospheric background, cinematic framing",
    "small subtle 'N' wax seal mark visible in the bottom corner",
  ];
  if (params.characters) {
    parts.push(`featuring character: ${params.characters}`);
  }
  if (params.characterRoles) {
    parts.push(`character role in this panel: ${params.characterRoles}`);
  }
  parts.push("no on-screen text, no speech bubbles in the image");
  parts.push("ar 3:4, vertical comic panel composition");
  return parts.join(", ");
}

// ── Panel dimensions ──
export const PANEL_LAYOUT = {
  COVER: { width: 768, height: 1024, label: "cover" },
  CLUE: { width: 768, height: 768, label: "clue" },
  REVEAL: { width: 768, height: 1024, label: "reveal" },
} as const;

// ── Animation easing constants (T16) ──
export const MOTION_EASING = {
  comicPan: "6s ease-in-out",
  zoomOut: "4s ease-out",
  captionFadeInDelay: "0.8s",
  typewriterSpeed: "40ms",
  letterboxExpand: "1.5s ease-in-out",
  panelReveal: "0.8s ease-out",
} as const;

// ── Breakpoint strategy (T4) ──
export const BREAKPOINTS = {
  sidebar: 1280, // xl: sidebar visible
  horizontalScroll: 768, // < 1280 horizontal scroll, >= 768 tablet
  fullCollapse: 768, // < 768 mobile full-width collapsible
  touchTargetMin: 44, // px
} as const;
