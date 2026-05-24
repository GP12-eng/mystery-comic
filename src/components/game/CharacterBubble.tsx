"use client";

import { ReactNode } from "react";
import CharacterPortrait from "./CharacterPortrait";
import { CharacterId } from "@/lib/characters";

interface CharacterBubbleProps {
  characterId: CharacterId;
  children: ReactNode;
  position?: "left" | "right";
}

export default function CharacterBubble({
  characterId,
  children,
  position = "left",
}: CharacterBubbleProps) {
  return (
    <div
      className={`flex gap-3 items-start my-3${position === "right" ? " flex-row-reverse" : ""}`}
    >
      <CharacterPortrait characterId={characterId} size={36} expression="neutral" />
      <div className={`speech-bubble flex-1${position === "right" ? " speech-bubble-right" : ""}`}>
        <div className="text-sm text-text-white leading-relaxed">{children}</div>
      </div>
    </div>
  );
}
