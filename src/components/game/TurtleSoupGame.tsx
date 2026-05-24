"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import Link from "next/link";
import { THEME_ICONS, THEME_LABELS, PuzzleTheme } from "@/lib/puzzles";
import { useThemeMusic } from "@/hooks/useThemeMusic";
import { useGameStore } from "@/store/gameStore";
import ComicSidebar from "./ComicSidebar";
import MotionComicReveal from "./MotionComicReveal";
import CharacterPortrait from "./CharacterPortrait";

const answerStyles: Record<string, string> = {
  YES: "border-gold/40 bg-gold/[0.06] border-l-2 border-l-gold",
  NO: "border-ember/40 bg-ember/[0.06] border-l-2 border-l-ember",
  IRRELEVANT: "border-white/5 bg-space-700 border-l-2 border-l-text-dim",
};
const answerColors: Record<string, string> = {
  YES: "text-gold",
  NO: "text-ember",
  IRRELEVANT: "text-text-mist",
};
const THEMES: PuzzleTheme[] = ["horror", "comedy", "mystery", "scifi", "historical"];

const WELCOME_MESSAGES: Record<PuzzleTheme, string> = {
  horror: "I know what happened in that dark place. Do you?",
  mystery: "Every mystery has a thread. Pull it.",
  scifi: "Time is a flat circle. This moment has happened before.",
  comedy: "The truth is absurd. Let's find out how absurd.",
  historical: "The past speaks in whispers. Listen carefully.",
};

const GAME_COST = 5;
const MAX_Q = 30;

export default function TurtleSoupGame() {
  const phase = useGameStore((s) => s.phase);
  const puzzle = useGameStore((s) => s.puzzle);
  const history = useGameStore((s) => s.history);
  const input = useGameStore((s) => s.input);
  const loading = useGameStore((s) => s.loading);
  const error = useGameStore((s) => s.error);
  const fullStory = useGameStore((s) => s.fullStory);
  const revealLoading = useGameStore((s) => s.revealLoading);
  const usedHint = useGameStore((s) => s.usedHint);
  const stats = useGameStore((s) => s.stats);
  const selectedTheme = useGameStore((s) => s.selectedTheme);

  const setPhase = useGameStore((s) => s.setPhase);
  const setSelectedTheme = useGameStore((s) => s.setSelectedTheme);
  const setInput = useGameStore((s) => s.setInput);
  const fetchPuzzle = useGameStore((s) => s.fetchPuzzle);
  const askQuestion = useGameStore((s) => s.askQuestion);
  const revealAnswer = useGameStore((s) => s.revealAnswer);
  const reset = useGameStore((s) => s.reset);

  const bottomRef = useRef<HTMLDivElement>(null);
  const musicPlaying = phase === "playing";
  useThemeMusic(puzzle?.theme || null, musicPlaying);

  const questionsLeft = MAX_Q - history.length;
  const cacheTotal = stats.l1 + stats.l3 + stats.l4;
  const hitRate = cacheTotal > 0 ? (((stats.l1 + stats.l3) / cacheTotal) * 100).toFixed(1) : "0";
  const recentThree = history.slice(-3).map((h) => h.a.answer);
  const isStuck =
    history.length >= 3 &&
    recentThree.every((a) => a === "NO") &&
    questionsLeft <= 10 &&
    !usedHint;
  const questionsCritical = questionsLeft <= 5;
  const questionsWarning = questionsLeft <= 10 && questionsLeft > 5;

  // LocalStorage tokens (legacy — Supabase migration in Phase 9)
  const [tokens, setTokens] = useState(0);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const u = localStorage.getItem("nebula_current_user");
    if (u) {
      const p = JSON.parse(u);
      setIsLoggedIn(true);
      setTokens(p.tokens ?? 0);
    }
  }, []);

  function deductTokensLocal(n: number) {
    const u = JSON.parse(localStorage.getItem("nebula_current_user") || "{}");
    u.tokens = Math.max(0, (u.tokens ?? 0) - n);
    localStorage.setItem("nebula_current_user", JSON.stringify(u));
    const users = JSON.parse(localStorage.getItem("nebula_users") || "[]");
    const i = users.findIndex((x: { email: string }) => x.email === u.email);
    if (i >= 0) {
      users[i].tokens = u.tokens;
      localStorage.setItem("nebula_users", JSON.stringify(users));
    }
    setTokens(u.tokens);
  }

  const handleFetchPuzzle = useCallback(
    async (theme?: PuzzleTheme | null) => {
      await fetchPuzzle(theme);
      if (isLoggedIn) deductTokensLocal(GAME_COST);
    },
    [fetchPuzzle, isLoggedIn]
  );

  const askHint = useCallback(async () => {
    if (usedHint || history.length >= MAX_Q) return;
    await askQuestion("Give me one subtle clue about what really happened. Be poetic but don't reveal the full truth. Max 12 words.");
  }, [usedHint, history.length, askQuestion]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history]);

  // ── REVEAL (Motion Comic) ──
  if (phase === "reveal") {
    if (fullStory) {
      return <MotionComicReveal />;
    }
    // Legacy fallback while story loads
    return (
      <div className="min-h-screen bg-space-900 flex items-center justify-center">
        <div className="text-center animate-fade-in-up">
          <div className="text-5xl mb-6 theme-loading-icon">🎬</div>
          <p className="font-display text-xl text-gold mb-2">Preparing the reveal...</p>
          <div className="mt-8 flex justify-center">
            <div className="w-32 h-0.5 bg-gradient-to-r from-transparent via-gold to-transparent animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  // ── LOBBY ──
  if (phase === "lobby") {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <p className="font-mono text-gold/60 tracking-[0.2em] uppercase text-xs mb-6">
          Turtle Soup
        </p>
        <div className="flex justify-center mb-4">
          <CharacterPortrait characterId="knox" size={64} expression="pleased" />
        </div>
        <h1 className="font-display text-3xl font-bold mb-3">
          Choose Your <span className="text-gold">Theme</span>
        </h1>
        <p className="text-text-mist text-sm mb-10">
          Pick a vibe. The AI will craft a mystery to match.
        </p>
        <div className="grid gap-3 sm:grid-cols-3 mb-10">
          {THEMES.map((t) => (
            <button
              key={t}
              onClick={() => {
                setSelectedTheme(t);
                setPhase("rules");
              }}
              className="game-card p-5 text-left min-h-[44px]"
            >
              <span className="text-2xl">{THEME_ICONS[t]}</span>
              <p className="mt-2 font-display font-bold text-text-white">
                {THEME_LABELS[t]}
              </p>
            </button>
          ))}
          <button
            onClick={() => {
              setSelectedTheme(null);
              setPhase("rules");
            }}
            className="game-card p-5 text-left min-h-[44px]"
          >
            <span className="text-2xl">🎲</span>
            <p className="mt-2 font-display font-bold text-text-white">
              Surprise Me
            </p>
            <p className="text-xs text-text-dim">Random</p>
          </button>
        </div>
        <Link
          href="/games"
          className="btn-ghost px-6 py-2.5 text-sm min-h-[44px] inline-flex items-center"
        >
          ← Back
        </Link>
      </div>
    );
  }

  // ── RULES ──
  if (phase === "rules") {
    const rules = [
      "You'll see a bizarre scenario — the 'soup surface.'",
      `You have ${MAX_Q} questions. Only YES or NO questions.`,
      "AI answers YES, NO, or IRRELEVANT — no extra info unless you use a Hint.",
      "Hint costs 1 question. Use it wisely.",
      "When you're ready (or out of questions), reveal the full story.",
      `Cost: ${GAME_COST} tokens. You have ${tokens}.`,
    ];
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="flex justify-center mb-4">
          <CharacterPortrait characterId="knox" size={64} expression="serious" />
        </div>
        <h1 className="font-display text-2xl font-bold mb-6">How It Works</h1>
        <p className="text-text-dim text-sm mb-4 italic">
          &ldquo;{selectedTheme ? `A ${THEME_LABELS[selectedTheme].toLowerCase()} tale awaits...` : "A mystery awaits..."}&rdquo;
        </p>
        <div className="space-y-4 text-left mb-10 bg-space-800 rounded-2xl p-6 border border-white/5">
          {rules.map((r, i) => (
            <div key={i} className="flex gap-3 text-sm text-text-mist">
              <span className="text-gold font-mono shrink-0">{i + 1}.</span>
              <span>{r}</span>
            </div>
          ))}
        </div>
        <div className="flex justify-center gap-4">
          <button
            onClick={() => setPhase("lobby")}
            className="btn-ghost px-6 py-2.5 text-sm min-h-[44px]"
          >
            ← Back
          </button>
          <button
            onClick={() => handleFetchPuzzle(selectedTheme)}
            disabled={loading || (isLoggedIn && tokens < GAME_COST)}
            className="btn-gold px-8 py-3 text-base min-h-[44px] disabled:opacity-30"
          >
            {loading
              ? "Loading..."
              : isLoggedIn && tokens < GAME_COST
                ? `Need ${GAME_COST} tokens`
                : "Start"}
          </button>
        </div>
        {!isLoggedIn && (
          <p className="mt-4 text-xs text-text-dim">
            <Link href="/signup" className="text-gold hover:underline">
              Sign up
            </Link>{" "}
            for 40 free tokens
          </p>
        )}
        {error && <p className="text-ember text-sm mt-4">{error}</p>}
      </div>
    );
  }

  // ── LOADING ──
  if (phase === "loading") {
    return (
      <div className="min-h-screen bg-space-900 flex items-center justify-center">
        <div className="text-center animate-fade-in-up">
          <div className="flex justify-center mb-4">
            <CharacterPortrait characterId="az" size={72} expression="surprised" />
          </div>
          <div className="text-5xl mb-6 theme-loading-icon">
            {selectedTheme ? THEME_ICONS[selectedTheme] : "🐢"}
          </div>
          <p className="font-display text-xl text-gold mb-2">
            Preparing your mystery
          </p>
          <p className="text-text-dim text-sm">
            Az is tinkering with the narrative engine...
          </p>
          <div className="mt-8 flex justify-center">
            <div className="w-32 h-0.5 bg-gradient-to-r from-transparent via-aurora to-transparent animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  // ── PLAYING ──
  if (!puzzle) return null;

  return (
    <div className="min-h-screen bg-space-900 flex flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 glass">
        <div className="flex items-center gap-3">
          <button
            onClick={() => reset()}
            className="text-text-dim hover:text-text-mist text-xs min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            ✕ Exit
          </button>
          <span className="text-text-dim hidden sm:inline text-xs">|</span>
          <span className="text-xs font-mono text-text-dim hidden sm:inline">
            {puzzle.theme ? THEME_LABELS[puzzle.theme] : ""} · {puzzle.difficulty?.toUpperCase()}
          </span>
        </div>
        <div className="flex items-center gap-3 text-xs font-mono">
          <span
            className={
              questionsCritical
                ? "text-ember animate-pulse-gold"
                : questionsWarning
                  ? "text-ember"
                  : "text-text-dim"
            }
          >
            Q:{questionsLeft}/{MAX_Q}
          </span>
          <button
            onClick={askHint}
            disabled={usedHint || loading || questionsLeft <= 0}
            className={`hover:underline disabled:text-text-dim disabled:no-underline text-[10px] min-h-[44px] min-w-[44px] flex items-center justify-center ${isStuck ? "text-aurora animate-pulse-aurora" : "text-aurora"}`}
          >
            {usedHint ? "Hint used" : "💡 Hint"}
          </button>
          <button
            onClick={revealAnswer}
            disabled={revealLoading || loading}
            className="text-ember hover:underline text-[10px] min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            {revealLoading ? "..." : "Reveal"}
          </button>
          {isLoggedIn && <span className="text-gold">{tokens} t</span>}
        </div>
      </div>

      {/* Comic sidebar — mobile horizontal scroll */}
      <ComicSidebar variant="standalone" />

      {/* Game area: main content + desktop sidebar */}
      <div className="flex-1 flex">
        {/* Main content */}
        <div className="flex-1 min-w-0 max-w-2xl mx-auto px-4 py-3 space-y-3">
          {/* Puzzle card — text only */}
          <div className="animate-fade-in-up">
            <div className="flex items-center gap-2 mb-2">
              <CharacterPortrait
                characterId={puzzle.narratorId}
                size={28}
                expression="neutral"
              />
              <span className="text-xs font-mono text-gold/60">AI Storyteller</span>
              <span className="text-[10px] text-text-dim">{puzzle.theme ? THEME_LABELS[puzzle.theme] : ""} · {puzzle.difficulty?.toUpperCase()}</span>
            </div>
            <div className="rounded-xl border border-gold/20 bg-space-800 p-4">
              <p className="font-display text-base font-bold leading-snug">
                {puzzle.surface}
              </p>
            </div>
          </div>

          {/* Chat area */}
          <div className="flex-1 space-y-2 min-h-[120px] pb-20">
            {/* Empty: welcome message */}
            {history.length === 0 && (
              <div className="flex justify-start items-start gap-2 animate-fade-in-up">
                <CharacterPortrait
                  characterId={puzzle.narratorId}
                  size={28}
                  expression="thinking"
                />
                <div className="rounded-2xl rounded-bl-sm px-4 py-2.5 border border-gold/20 bg-space-800 max-w-[78%]">
                  <p className="text-text-mist text-sm italic">
                    {WELCOME_MESSAGES[puzzle.theme]}
                  </p>
                </div>
              </div>
            )}

            {history.map((entry, i) => (
              <div key={i} className="space-y-2 animate-fade-in-up">
                <div className="flex justify-end items-end gap-2">
                  <div className="bg-gold/10 text-gold rounded-2xl rounded-br-sm px-4 py-2.5 max-w-[78%] text-sm">
                    {entry.q}
                  </div>
                  <div className="w-7 h-7 rounded-full bg-gold/20 flex items-center justify-center text-xs shrink-0">
                    🧑
                  </div>
                </div>
                <div className="flex justify-start items-start gap-2">
                  <CharacterPortrait
                    characterId={puzzle.narratorId}
                    size={28}
                    expression={
                      entry.a.answer === "YES"
                        ? "pleased"
                        : entry.a.answer === "NO"
                          ? "serious"
                          : "thinking"
                    }
                  />
                  <div className="max-w-[78%]">
                    <div
                      className={`rounded-2xl rounded-bl-sm px-4 py-2.5 border text-sm ${answerStyles[entry.a.answer]}`}
                    >
                      <p
                        className={`font-mono font-bold text-sm ${answerColors[entry.a.answer]}`}
                      >
                        {entry.a.answer}
                      </p>
                      {entry.a.comment &&
                        entry.a.comment !== "..." && (
                          <p className="text-text-mist text-xs mt-0.5 italic">
                            {entry.a.comment}
                          </p>
                        )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start items-start gap-2">
                <CharacterPortrait
                  characterId={puzzle.narratorId}
                  size={28}
                  expression="thinking"
                />
                <div className="bg-space-700 rounded-2xl px-4 py-2.5 text-sm text-text-dim typewriter">
                  Thinking
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {error && <p className="text-ember text-xs text-center">{error}</p>}

          {/* Input — sticky bottom */}
          <div className="sticky bottom-0 bg-space-900/95 backdrop-blur-xl pt-4 pb-4 space-y-3">
            <div className="flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") askQuestion();
                }}
                placeholder={
                  questionsLeft <= 0
                    ? "Questions exhausted. Reveal the answer."
                    : questionsCritical
                      ? "Last questions... choose carefully"
                      : "Ask a yes/no question..."
                }
                disabled={loading || questionsLeft <= 0}
                className="input-field flex-1 focus:ring-2 focus:ring-gold/50 min-h-[44px]"
              />
              <button
                onClick={() => askQuestion()}
                disabled={loading || !input.trim() || questionsLeft <= 0}
                className="btn-gold px-6 py-3 text-sm disabled:opacity-30 min-h-[44px] min-w-[60px] focus-visible:ring-2 focus-visible:ring-gold/50"
              >
                ASK
              </button>
            </div>
            <div className="flex justify-between items-center font-mono text-[10px] text-text-dim">
              <span className={questionsCritical ? "text-ember" : ""}>
                {questionsLeft} left
              </span>
              <button
                onClick={revealAnswer}
                className="text-ember hover:underline min-h-[44px] min-w-[44px] flex items-center justify-center"
              >
                I give up — show me
              </button>
            </div>
          </div>
        </div>
        {/* Desktop comic sidebar on the RIGHT */}
        <ComicSidebar variant="inline" />
      </div>
    </div>
  );
}
