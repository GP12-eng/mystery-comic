import { THEME_ICONS, THEME_LABELS } from "@/lib/puzzles";
import Link from "next/link";

export default function NumberBombPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
      <span className="text-5xl mb-6">💣</span>
      <h1 className="font-display text-3xl font-bold mb-2">Number Bomb</h1>
      <p className="text-text-mist text-sm max-w-md mb-2">Guess the hidden number. Each wrong guess tightens the trap.</p>
      <p className="text-text-dim text-xs mb-8">1–8 players · 2 tokens · Zero AI cost — pure logic</p>
      <span className="bg-space-700 text-text-dim px-4 py-2 rounded-full text-xs font-mono">Coming Soon</span>
      <Link href="/games" className="mt-8 text-gold text-sm hover:underline">← Back to Lobby</Link>
    </div>
  );
}
