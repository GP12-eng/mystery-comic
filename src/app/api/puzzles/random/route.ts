import { NextRequest, NextResponse } from "next/server";
import { getRandomPuzzle, PuzzleTheme, THEME_LABELS } from "@/lib/puzzles";

export async function GET(req: NextRequest) {
  const theme = req.nextUrl.searchParams.get("theme") as PuzzleTheme | null;
  const puzzle = getRandomPuzzle(theme || undefined);
  const fallbackSurface = `/images/puzzles/${puzzle.id}-surface.svg`;
  const fallbackReveal = `/images/puzzles/${puzzle.id}-reveal.svg`;
  return NextResponse.json({
    id: puzzle.id,
    surface: puzzle.surface,
    difficulty: puzzle.difficulty,
    theme: puzzle.theme,
    themeLabel: THEME_LABELS[puzzle.theme],
    surfaceImage: puzzle.surfaceImage,
    revealImage: puzzle.revealImage,
    fallbackSurfaceImage: fallbackSurface,
    fallbackRevealImage: fallbackReveal,
    maxQuestions: 30,
    // T7: Include comic panels in response
    comicPanels: puzzle.comicPanels,
    narratorId: puzzle.narratorId,
    narratorCast: puzzle.narratorCast,
  });
}
