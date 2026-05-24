"use client";

import { create } from "zustand";
import { Puzzle, PuzzleTheme, ComicPanel } from "@/lib/puzzles";
import { getUnlockedPanels } from "@/lib/comic-unlock";

interface AskResult {
  answer: "YES" | "NO" | "IRRELEVANT";
  comment: string;
  cacheHit: "L1" | "L3" | "L4";
  questionsRemaining: number;
}

interface HistoryEntry {
  q: string;
  a: AskResult;
}

export type GamePhase = "lobby" | "rules" | "loading" | "playing" | "reveal";
export type MusicState = "silent" | "exploring" | "tension" | "climax";

interface GameState {
  // Puzzle
  puzzle: Puzzle | null;
  phase: GamePhase;
  selectedTheme: PuzzleTheme | null;

  // Gameplay
  history: HistoryEntry[];
  input: string;
  loading: boolean;
  error: string;
  fullStory: string;
  revealLoading: boolean;
  usedHint: boolean;

  // Images
  surfaceImgSrc: string | undefined;
  revealImgSrc: string | undefined;

  // Comic
  unlockedPanels: ComicPanel[];

  // Stats
  stats: { l1: number; l3: number; l4: number };
  cardExpanded: boolean;

  // Derived helpers
  questionsLeft: () => number;
  musicState: () => MusicState;

  // Actions
  setPhase: (p: GamePhase) => void;
  setSelectedTheme: (t: PuzzleTheme | null) => void;
  setInput: (s: string) => void;
  setCardExpanded: (b: boolean) => void;
  fetchPuzzle: (theme?: PuzzleTheme | null) => Promise<void>;
  askQuestion: (overrideQ?: string) => Promise<void>;
  revealAnswer: () => Promise<void>;
  reset: () => void;
}

const MAX_QUESTIONS = 30;

export const useGameStore = create<GameState>()((set, get) => ({
  puzzle: null,
  phase: "lobby",
  selectedTheme: null,
  history: [],
  input: "",
  loading: false,
  error: "",
  fullStory: "",
  revealLoading: false,
  usedHint: false,
  surfaceImgSrc: undefined,
  revealImgSrc: undefined,
  unlockedPanels: [],
  stats: { l1: 0, l3: 0, l4: 0 },
  cardExpanded: true,

  questionsLeft() {
    return MAX_QUESTIONS - get().history.length;
  },

  musicState() {
    const { phase, questionsLeft, history } = get();
    if (phase !== "playing") return "silent";
    if (questionsLeft() <= 5) return "tension";
    if (questionsLeft() <= 10 && history.filter((h) => h.a.answer === "NO").length >= 3)
      return "tension";
    return "exploring";
  },

  setPhase(p) {
    set({ phase: p });
  },

  setSelectedTheme(t) {
    set({ selectedTheme: t });
  },

  setInput(s) {
    set({ input: s });
  },

  setCardExpanded(b) {
    set({ cardExpanded: b });
  },

  async fetchPuzzle(theme) {
    set({ loading: true, error: "", phase: "loading", fullStory: "", history: [], unlockedPanels: [], stats: { l1: 0, l3: 0, l4: 0 }, usedHint: false });
    try {
      const url = theme ? `/api/puzzles/random?theme=${theme}` : "/api/puzzles/random";
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch puzzle");
      const data = await res.json();
      const puzzle: Puzzle = {
        id: data.id,
        surface: data.surface,
        truth: "",
        key_facts: [],
        difficulty: data.difficulty,
        theme: data.theme,
        surfaceImage: data.surfaceImage,
        revealImage: data.revealImage,
        localSurfaceImage: data.fallbackSurfaceImage,
        localRevealImage: data.fallbackRevealImage,
        comicPanels: data.comicPanels || [],
        narratorId: data.narratorId || "knox",
        narratorCast: data.narratorCast || ["knox"],
      };
      const unlocked = getUnlockedPanels(puzzle.comicPanels, [], false);
      set({
        puzzle,
        phase: "playing",
        loading: false,
        unlockedPanels: unlocked,
        surfaceImgSrc: puzzle.surfaceImage,
      });
    } catch (e) {
      set({ loading: false, error: "Failed to load puzzle. Try again.", phase: "lobby" });
    }
  },

  async askQuestion(overrideQ) {
    const { puzzle, history, input } = get();
    const q = overrideQ || input.trim();
    if (!puzzle || !q) return;

    set({ input: "", loading: true, error: "" });

    try {
      const res = await fetch("/api/game/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          puzzleId: puzzle.id,
          question: q,
          questionNumber: history.length + 1,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Request failed" }));
        set({ loading: false, error: err.error || "Something went wrong" });
        return;
      }

      const result: AskResult = await res.json();
      const newHistory = [...history, { q, a: result }];

      // T1: Compute unlocked panels based on updated history
      const unlocked = getUnlockedPanels(puzzle.comicPanels, newHistory.map((h) => h.q), false);

      set((s) => ({
        history: newHistory,
        loading: false,
        unlockedPanels: unlocked,
        stats: {
          l1: s.stats.l1 + (result.cacheHit === "L1" ? 1 : 0),
          l3: s.stats.l3 + (result.cacheHit === "L3" ? 1 : 0),
          l4: s.stats.l4 + (result.cacheHit === "L4" ? 1 : 0),
        },
      }));
    } catch {
      set({ loading: false, error: "Network error. Check your connection." });
    }
  },

  async revealAnswer() {
    const { puzzle } = get();
    if (!puzzle) return;

    set({ revealLoading: true, phase: "reveal" });

    try {
      const res = await fetch("/api/game/reveal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ puzzleId: puzzle.id }),
      });

      if (!res.ok) {
        set({ fullStory: puzzle.surface + "\n\nThe truth remains hidden...", revealLoading: false });
        return;
      }

      const data = await res.json();
      const unlocked = getUnlockedPanels(puzzle.comicPanels, get().history.map((h) => h.q), true);

      set({
        fullStory: data.story,
        revealLoading: false,
        unlockedPanels: unlocked,
        revealImgSrc: puzzle.revealImage,
      });
    } catch {
      set({ fullStory: puzzle.surface, revealLoading: false });
    }
  },

  reset() {
    set({
      puzzle: null,
      phase: "lobby",
      selectedTheme: null,
      history: [],
      input: "",
      loading: false,
      error: "",
      fullStory: "",
      revealLoading: false,
      usedHint: false,
      surfaceImgSrc: undefined,
      revealImgSrc: undefined,
      unlockedPanels: [],
      stats: { l1: 0, l3: 0, l4: 0 },
      cardExpanded: true,
    });
  },
}));
