import { NextRequest, NextResponse } from "next/server";
import { getPuzzleById } from "@/lib/puzzles";
import { revealAnswer } from "@/lib/deepseek";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { puzzleId } = body as { puzzleId: string };

  if (!puzzleId) {
    return NextResponse.json({ error: "Missing puzzleId" }, { status: 400 });
  }

  const puzzle = getPuzzleById(puzzleId);
  if (!puzzle) {
    return NextResponse.json({ error: "Puzzle not found" }, { status: 404 });
  }

  try {
    const story = await revealAnswer(
      puzzle.truth,
      puzzle.surface,
      puzzle.theme,
      puzzle.narratorCast
    );
    return NextResponse.json({ story: story || puzzle.truth });
  } catch {
    return NextResponse.json({ story: `${puzzle.surface}\n\n${puzzle.truth}` });
  }
}
