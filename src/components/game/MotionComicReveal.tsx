"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useGameStore } from "@/store/gameStore";
import ComicImage from "./ComicImage";
import { MOTION_EASING } from "@/lib/visual-style";

export default function MotionComicReveal() {
  const puzzle = useGameStore((s) => s.puzzle);
  const fullStory = useGameStore((s) => s.fullStory);
  const setPhase = useGameStore((s) => s.setPhase);
  const reset = useGameStore((s) => s.reset);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [captionVisible, setCaptionVisible] = useState(false);
  const [captionText, setCaptionText] = useState("");
  const [isPaused, setIsPaused] = useState(false);
  const [showCurtain, setShowCurtain] = useState(false);
  const [letterboxReady, setLetterboxReady] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  const allPanels = puzzle?.comicPanels || [];
  const currentPanel = allPanels[currentIndex];
  const prefersReducedMotion = typeof window !== "undefined"
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const advance = useCallback(() => {
    clearTimer();
    if (currentIndex >= allPanels.length - 1) {
      setShowCurtain(true);
      return;
    }
    const next = currentIndex + 1;
    setCurrentIndex(next);
    setCaptionVisible(false);
    setCaptionText("");

    const panel = allPanels[next];
    const displayDuration = panel.type === "cover" ? 4000 : 3500;

    timerRef.current = setTimeout(() => {
      setCaptionText(panel.caption);
      setCaptionVisible(true);

      timerRef.current = setTimeout(() => {
        setCaptionVisible(false);
        advance();
      }, 3000);
    }, prefersReducedMotion ? 500 : displayDuration);
  }, [currentIndex, allPanels, clearTimer, prefersReducedMotion]);

  const goBack = useCallback(() => {
    clearTimer();
    if (currentIndex > 0) {
      const prev = currentIndex - 1;
      setCurrentIndex(prev);
      setCaptionVisible(true);
      setCaptionText(allPanels[prev].caption);
    }
  }, [currentIndex, allPanels, clearTimer]);

  const skipToEnd = useCallback(() => {
    clearTimer();
    setShowCurtain(true);
  }, [clearTimer]);

  const togglePause = useCallback(() => {
    setIsPaused((p) => {
      if (p) {
        advance();
      } else {
        clearTimer();
      }
      return !p;
    });
  }, [advance, clearTimer]);

  // T14: Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (showCurtain) return;
      switch (e.key) {
        case "Escape":
          e.preventDefault();
          skipToEnd();
          break;
        case " ":
          e.preventDefault();
          togglePause();
          break;
        case "ArrowLeft":
          e.preventDefault();
          goBack();
          break;
        case "ArrowRight":
          e.preventDefault();
          advance();
          break;
        case "Tab":
          // Focus trap: cycle between skip/replay buttons only
          e.preventDefault();
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showCurtain, skipToEnd, togglePause, goBack, advance]);

  // Start sequence
  useEffect(() => {
    const startTimer = setTimeout(() => {
      setLetterboxReady(true);
    }, 300);

    const panelTimer = setTimeout(() => {
      if (currentPanel) {
        setCaptionText(currentPanel.caption);
        setCaptionVisible(true);
      }

      const nextTimer = setTimeout(() => {
        setCaptionVisible(false);
        advance();
      }, 3000);

      return () => clearTimeout(nextTimer);
    }, 1800);

    return () => {
      clearTimeout(startTimer);
      clearTimeout(panelTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Focus trap
  useEffect(() => {
    if (overlayRef.current) {
      overlayRef.current.focus();
    }
  }, []);

  const handlePlayAgain = () => {
    reset();
  };

  const handleBackToLobby = () => {
    reset();
  };

  // Curtain call
  if (showCurtain) {
    return (
      <div className="curtain-call" role="dialog" aria-label="Curtain call">
        <div className="flex gap-6 mb-4">
          {(["knox", "jin", "poe", "az"] as const).map((cid) => (
            <div
              key={cid}
              className="w-16 h-24 rounded-full flex items-center justify-center text-3xl"
              style={{
                background: `linear-gradient(to bottom, transparent 40%, ${cid === "knox" ? "#5B4FCF33" : cid === "jin" ? "#D4A04A33" : cid === "poe" ? "#8B000033" : "#2DD4BF33"})`,
              }}
              aria-hidden
            >
              🎭
            </div>
          ))}
        </div>
        <h2>Nebula Troupe thanks you for watching</h2>
        <p className="text-text-mist text-sm mb-4">迷雾剧团 · 感谢观看</p>
        <div className="flex gap-3">
          <button className="btn-gold px-6 py-3 text-sm" onClick={handlePlayAgain} style={{ minWidth: 44, minHeight: 44 }}>
            Play Again
          </button>
          <button className="btn-ghost px-6 py-3 text-sm" onClick={handleBackToLobby} style={{ minWidth: 44, minHeight: 44 }}>
            Back to Lobby
          </button>
        </div>
      </div>
    );
  }

  if (!currentPanel) return null;

  return (
    <div
      ref={overlayRef}
      className="motion-comic-overlay"
      role="dialog"
      aria-label="Motion comic reveal"
      tabIndex={-1}
    >
      {/* Letterbox bars */}
      <div className={`letterbox-top${letterboxReady ? " letterbox-expanded" : ""}`} />
      <div className={`letterbox-bottom${letterboxReady ? " letterbox-expanded" : ""}`} />

      {/* Film grain */}
      <div className="film-grain" />

      {/* Panel image */}
      <div
        className={`motion-panel-image ${currentPanel.layout === "full" ? "motion-panel-full" : "motion-panel-spotlight"}`}
      >
        <ComicImage
          src={currentPanel.imageUrl}
          fallbackSrc={currentPanel.localImage}
          alt={currentPanel.caption}
          characterId={currentPanel.characterId}
          characterRole={currentPanel.characterRole}
          width={currentPanel.type === "cover" || currentPanel.type === "reveal" ? 768 : 768}
          height={currentPanel.type === "cover" || currentPanel.type === "reveal" ? 1024 : 768}
          priority={currentIndex <= 1}
        />
      </div>

      {/* Caption */}
      <div className={`comic-caption${captionVisible ? " comic-caption-visible" : ""}`}>
        <span className="caption-typewriter">{captionText}</span>
      </div>

      {/* Pause indicator */}
      {isPaused && (
        <div className="fixed inset-0 flex items-center justify-center z-110 pointer-events-none">
          <span className="text-gold text-2xl font-display animate-pulse">⏸ Paused</span>
        </div>
      )}

      {/* Progress dots */}
      <div className="motion-progress-dots" role="progressbar" aria-valuenow={currentIndex + 1} aria-valuemin={0} aria-valuemax={allPanels.length}>
        {allPanels.map((_, i) => (
          <div key={i} className={`motion-dot${i <= currentIndex ? " motion-dot-active" : ""}`} />
        ))}
      </div>

      {/* Controls */}
      <div className="fixed bottom-12 left-0 right-0 flex justify-center gap-4 z-103">
        <button
          className="btn-ghost px-4 py-2 text-xs"
          onClick={goBack}
          disabled={currentIndex === 0}
          style={{ minWidth: 44, minHeight: 44 }}
          aria-label="Previous panel"
        >
          ← Prev
        </button>
        <button
          className="btn-ghost px-4 py-2 text-xs"
          onClick={togglePause}
          style={{ minWidth: 44, minHeight: 44 }}
          aria-label={isPaused ? "Resume playback" : "Pause playback"}
        >
          {isPaused ? "▶ Play" : "⏸ Pause"}
        </button>
        <button
          className="btn-ghost px-4 py-2 text-xs"
          onClick={advance}
          disabled={currentIndex >= allPanels.length - 1}
          style={{ minWidth: 44, minHeight: 44 }}
          aria-label="Next panel"
        >
          Next →
        </button>
        <button
          className="btn-ghost px-4 py-2 text-xs text-ember"
          onClick={skipToEnd}
          style={{ minWidth: 44, minHeight: 44 }}
          aria-label="Skip to end"
        >
          Skip »
        </button>
      </div>
    </div>
  );
}
