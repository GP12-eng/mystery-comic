import { NextRequest, NextResponse } from "next/server";
import { getPuzzleById } from "@/lib/puzzles";
import { getL1, setL1, getL3 } from "@/lib/cache";
import { classifyAnswer } from "@/lib/deepseek";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { puzzleId, question, questionNumber } = body as {
    puzzleId: string;
    question: string;
    questionNumber: number;
  };

  if (!puzzleId || !question || !question.trim()) {
    return NextResponse.json({ error: "Missing puzzleId or question" }, { status: 400 });
  }
  if (question.trim().length < 3) {
    return NextResponse.json({ error: "Question too short" }, { status: 400 });
  }
  if (question.length > 300) {
    return NextResponse.json({ error: "Question too long" }, { status: 400 });
  }

  const puzzle = getPuzzleById(puzzleId);
  if (!puzzle) {
    return NextResponse.json({ error: "Puzzle not found" }, { status: 404 });
  }

  // L1: Exact match cache
  const l1Hit = getL1(puzzleId, question);
  if (l1Hit) {
    return NextResponse.json({
      answer: l1Hit.answer,
      comment: l1Hit.comment,
      cacheHit: "L1" as const,
      questionsRemaining: Math.max(0, 30 - questionNumber),
    });
  }

  // L3: Keyword match against truth facts
  const l3Hit = getL3(puzzle.key_facts, question);
  if (l3Hit) {
    setL1(puzzleId, question, l3Hit.answer, l3Hit.comment);
    return NextResponse.json({
      answer: l3Hit.answer,
      comment: l3Hit.comment,
      cacheHit: "L3" as const,
      questionsRemaining: Math.max(0, 30 - questionNumber),
    });
  }

  // L4: DeepSeek API with character persona
  try {
    const result = await classifyAnswer(
      puzzle.truth,
      puzzle.key_facts,
      question,
      puzzle.theme,
      puzzle.narratorId
    );
    setL1(puzzleId, question, result.answer, result.comment);
    return NextResponse.json({
      answer: result.answer,
      comment: result.comment,
      cacheHit: "L4" as const,
      questionsRemaining: Math.max(0, 30 - questionNumber),
    });
  } catch (error) {
    console.error("DeepSeek API error:", error);
    return NextResponse.json({ error: "AI service unavailable" }, { status: 503 });
  }
}
