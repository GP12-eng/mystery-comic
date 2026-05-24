"use client";

import { useState, useCallback } from "react";

function pollinationsUrl(prompt: string): string {
  const short = prompt.slice(0, 200);
  const encoded = encodeURIComponent(short);
  return `https://image.pollinations.ai/prompt/${encoded}?width=512&height=512&nologo=true`;
}

export function useComicImage() {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const generateImage = useCallback((prompt: string) => {
    setLoading(true);
    const url = pollinationsUrl(prompt);
    setImageUrl(url);
    // Pollinations.ai streams the image — it becomes available as the browser renders it
    // We use an img onLoad to detect when it's ready
  }, []);

  const onLoad = useCallback(() => { setLoading(false); }, []);
  const onError = useCallback(() => {
    // Retry once with shorter prompt after 3s
    setLoading(false);
  }, []);

  return { imageUrl, loading, onLoad, onError, generateImage };
}

export function getSurfaceImagePrompt(surface: string, theme: string): string {
  const keywords = surface.replace(/[^\w\s]/g, " ").split(/\s+/).slice(0, 12).join(" ");
  const styleMap: Record<string, string> = {
    horror: "eerie atmospheric dark illustration",
    comedy: "whimsical dark comedy illustration stylized",
    mystery: "noir detective illustration dramatic shadows",
    scifi: "sci-fi cosmic illustration ethereal",
    historical: "vintage historical illustration sepia",
  };
  const style = styleMap[theme] || styleMap.mystery;
  return `${style}, ${keywords}`;
}

export function getRevealImagePrompt(surface: string, truth: string, theme: string): string {
  const keyScene = truth.split(".")[0].replace(/[^\w\s]/g, " ").split(/\s+/).slice(0, 15).join(" ");
  const styleMap: Record<string, string> = {
    horror: "horror comic panel dramatic reveal cinematic",
    comedy: "dark comedy comic panel reveal stylized",
    mystery: "mystery comic panel finale atmospheric noir",
    scifi: "sci-fi comic panel revelation cosmic",
    historical: "historical comic panel vintage dramatic",
  };
  const style = styleMap[theme] || styleMap.mystery;
  return `${style}, ${keyScene}`;
}

