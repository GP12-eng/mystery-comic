"use client";

import Image from "next/image";
import { useState, useCallback } from "react";
import { CharacterId, getCharacterColorHex } from "@/lib/characters";

interface ComicImageProps {
  src: string;
  fallbackSrc: string;
  alt: string;
  locked?: boolean;
  characterId?: CharacterId;
  characterRole?: string;
  width?: number;
  height?: number;
  onLoad?: () => void;
  onError?: () => void;
  priority?: boolean;
}

export default function ComicImage({
  src,
  fallbackSrc,
  alt,
  locked = false,
  characterId,
  characterRole,
  width = 768,
  height = 768,
  onLoad,
  onError,
  priority = false,
}: ComicImageProps) {
  const [imgSrc, setImgSrc] = useState(src);
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  const handleError = useCallback(() => {
    if (!hasError) {
      setImgSrc(fallbackSrc);
      setHasError(true);
      onError?.();
    }
  }, [hasError, fallbackSrc, onError]);

  const handleLoad = useCallback(() => {
    setIsLoaded(true);
    onLoad?.();
  }, [onLoad]);

  const accentColor = characterId ? getCharacterColorHex(characterId) : undefined;

  return (
    <div
      className={`comic-panel relative${locked ? " comic-panel-locked" : ""}${!locked && isLoaded ? " comic-panel-unlocked" : ""}`}
      data-character={characterId}
      style={accentColor ? { ["--panel-accent" as string]: accentColor } : undefined}
      aria-label={alt}
      role="img"
    >
      {/* Skeleton placeholder */}
      {!isLoaded && !locked && (
        <div className="skeleton absolute inset-0" style={{ width: "100%", height: "100%" }} />
      )}

      <Image
        src={imgSrc}
        alt={alt}
        width={width}
        height={height}
        className={`w-full h-auto object-cover${!isLoaded && !locked ? " opacity-0" : ""}${isLoaded && !locked ? " image-reveal image-reveal-loaded" : ""}`}
        loading={priority ? undefined : "lazy"}
        onError={handleError}
        onLoad={handleLoad}
        unoptimized={imgSrc.startsWith("https://image.pollinations.ai")}
      />

      {/* Locked overlay */}
      {locked && (
        <div className="absolute inset-0 flex items-center justify-center z-2">
          <span className="text-4xl text-gold/50 font-display select-none">?</span>
        </div>
      )}

      {/* Character tag */}
      {characterId && characterRole && !locked && (
        <div className="character-tag">
          <div
            className="w-5 h-5 rounded-full border"
            style={{ borderColor: accentColor, backgroundColor: accentColor + "20" }}
          />
          <span>{characterRole}</span>
        </div>
      )}

      {/* Error state */}
      {hasError && (
        <div className="absolute bottom-2 left-2 right-2 z-2 text-xs text-text-dim font-mono">
          Panel unavailable — placeholder shown
        </div>
      )}
    </div>
  );
}
