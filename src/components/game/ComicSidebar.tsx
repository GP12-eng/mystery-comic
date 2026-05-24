"use client";

import { useGameStore } from "@/store/gameStore";
import ComicImage from "./ComicImage";
import { useCallback } from "react";

interface ComicSidebarProps {
  variant?: "inline" | "standalone";
}

export default function ComicSidebar({ variant = "inline" }: ComicSidebarProps) {
  const puzzle = useGameStore((s) => s.puzzle);
  const unlockedPanels = useGameStore((s) => s.unlockedPanels);
  const cardExpanded = useGameStore((s) => s.cardExpanded);
  const setCardExpanded = useGameStore((s) => s.setCardExpanded);

  const allPanels = puzzle?.comicPanels || [];
  const unlockedIds = new Set(unlockedPanels.map((p) => p.id));

  const toggleMobile = useCallback(() => {
    setCardExpanded(!cardExpanded);
  }, [cardExpanded, setCardExpanded]);

  if (allPanels.length === 0) return null;

  const panelEls = allPanels.map((panel) => {
    const isUnlocked = unlockedIds.has(panel.id);
    return (
      <div key={panel.id} className="flex-shrink-0 w-[140px] xl:w-full" role="listitem">
        <ComicImage
          src={panel.imageUrl}
          fallbackSrc={panel.localImage}
          alt={panel.caption}
          locked={!isUnlocked}
          characterId={panel.characterId}
          characterRole={isUnlocked ? panel.characterRole : undefined}
          width={768}
          height={panel.type === "cover" || panel.type === "reveal" ? 1024 : 768}
        />
        {isUnlocked && (
          <p className="text-[10px] text-text-dim font-mono mt-1 px-0.5 line-clamp-2 leading-tight">
            {panel.caption}
          </p>
        )}
      </div>
    );
  });

  // Mobile: horizontal scroll strip (always used)
  const mobileStrip = (
    <>
      <button
        className="xl:hidden flex items-center gap-2 px-3 py-1 text-[10px] text-text-mist hover:text-gold transition-colors"
        onClick={toggleMobile}
        aria-label={cardExpanded ? "Collapse comic strip" : "Expand comic strip"}
        style={{ minHeight: 44, minWidth: 44 }}
      >
        <span className="font-mono">
          {cardExpanded ? "▼" : "▲"} CLUES ({unlockedPanels.length}/{allPanels.length})
        </span>
      </button>
      {cardExpanded && (
        <div
          className="xl:hidden flex gap-2 overflow-x-auto px-3 pb-2"
          role="list"
          aria-label="Comic panels"
        >
          {panelEls}
        </div>
      )}
    </>
  );

  // Desktop: vertical panel stack
  const desktopSidebar = (
    <aside
      className="hidden xl:flex flex-col gap-2 overflow-y-auto w-1/4 min-w-[180px] max-w-[280px] shrink-0 pl-3 border-l border-white/5"
      role="list"
      aria-label="Comic panels"
      style={{ maxHeight: "calc(100vh - 60px)" }}
    >
      {panelEls}
    </aside>
  );

  if (variant === "standalone") {
    return <>{mobileStrip}</>;
  }

  return desktopSidebar;
}
