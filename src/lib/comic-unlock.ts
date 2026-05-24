import { ComicPanel, UnlockCondition } from "./puzzles";

// ── Normalize question text for matching ──
export function normalizeQuestion(q: string): string {
  return q
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .trim();
}

// ── Check if a single unlock condition is satisfied ──
function checkCondition(
  condition: UnlockCondition,
  askedQuestions: string[],
  isRevealed: boolean
): boolean {
  switch (condition.type) {
    case "keyword": {
      const allText = askedQuestions.map(normalizeQuestion).join(" ");
      const matchCount = condition.keywords.filter((kw) =>
        allText.includes(normalizeQuestion(kw))
      ).length;
      return matchCount >= Math.ceil(condition.keywords.length * condition.matchThreshold);
    }
    case "question_count": {
      return askedQuestions.length >= condition.minQuestions;
    }
    case "reveal": {
      return isRevealed;
    }
    default: {
      // T11: Unknown condition type — log warning, treat as locked (don't crash)
      console.warn(
        `[comic-unlock] Unknown unlock condition type: ${(condition as UnlockCondition).type}`,
        condition
      );
      return false;
    }
  }
}

// ── Get unlocked panels based on player progress ──
export function getUnlockedPanels(
  panels: ComicPanel[],
  askedQuestions: string[],
  isRevealed: boolean
): ComicPanel[] {
  if (isRevealed) return panels;

  return panels.filter((panel) => {
    // Cover panel is always unlocked
    if (panel.type === "cover") return true;

    // No conditions → locked until reveal
    if (panel.unlockCondition.length === 0) return false;

    // All conditions must be satisfied (AND logic)
    return panel.unlockCondition.every((cond) =>
      checkCondition(cond, askedQuestions, false)
    );
  });
}

// ── Get total unlocked count (for progress tracking) ──
export function getUnlockProgress(
  panels: ComicPanel[],
  askedQuestions: string[],
  isRevealed: boolean
): { unlocked: number; total: number } {
  const unlocked = getUnlockedPanels(panels, askedQuestions, isRevealed);
  return { unlocked: unlocked.length, total: panels.length };
}
