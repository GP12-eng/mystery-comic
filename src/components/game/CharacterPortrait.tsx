"use client";

import Image from "next/image";
import { CharacterId, getCharacter, getCharacterColorHex } from "@/lib/characters";

type Expression = "neutral" | "surprised" | "thinking" | "worried" | "pleased" | "serious";

interface CharacterPortraitProps {
  characterId: CharacterId;
  expression?: Expression;
  size?: number;
  blinking?: boolean;
  className?: string;
}

export default function CharacterPortrait({
  characterId,
  expression = "neutral",
  size = 48,
  blinking = true,
  className = "",
}: CharacterPortraitProps) {
  const character = getCharacter(characterId);
  const colorHex = getCharacterColorHex(characterId);
  const imagePath = `/images/characters/${characterId}-${expression}.svg`;

  return (
    <div
      className={`character-portrait${blinking ? " character-portrait-blink" : ""} ${className}`}
      data-character={characterId}
      style={{
        width: size,
        height: size,
        minWidth: size,
        minHeight: size,
        borderColor: colorHex,
      }}
      title={`${character.name} — ${character.role}`}
      role="img"
      aria-label={`${character.name}, ${expression}`}
    >
      <Image
        src={imagePath}
        alt={`${character.name} (${expression})`}
        width={size - 4}
        height={size - 4}
        className="rounded-full object-cover"
        onError={(e) => {
          // Fallback: show initials
          const target = e.currentTarget;
          target.style.display = "none";
          const parent = target.parentElement;
          if (parent) {
            const span = document.createElement("span");
            span.textContent = character.name.charAt(0);
            span.style.cssText = `color:${colorHex};font-family:var(--font-display);font-size:${size * 0.4}px`;
            parent.appendChild(span);
          }
        }}
      />
    </div>
  );
}
