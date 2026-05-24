// L1: Exact match cache (in-memory for dev, Redis in prod)
interface CacheEntry { answer: string; comment: string; }
const l1Cache = new Map<string, CacheEntry>();

export function normalizeQuestion(q: string): string {
  return q.toLowerCase().trim().replace(/[^\w\s]/g, "");
}

export function getL1(puzzleId: string, question: string): CacheEntry | null {
  const key = `${puzzleId}:${normalizeQuestion(question)}`;
  return l1Cache.get(key) || null;
}

export function setL1(puzzleId: string, question: string, answer: string, comment: string): void {
  const key = `${puzzleId}:${normalizeQuestion(question)}`;
  l1Cache.set(key, { answer, comment });
}

// L3: Keyword match against puzzle truth facts
export function getL3(facts: string[], question: string): { answer: string; comment: string } | null {
  const q = normalizeQuestion(question);
  for (const fact of facts) {
    const keywords = normalizeQuestion(fact).split(/\s+/).filter((w) => w.length > 3);
    if (keywords.length === 0) continue;
    const matchCount = keywords.filter((kw) => q.includes(kw)).length;
    if (matchCount >= keywords.length * 0.5) {
      return { answer: "YES", comment: "..." };
    }
  }
  return null;
}

export function getCacheStats() {
  return { l1Size: l1Cache.size };
}
