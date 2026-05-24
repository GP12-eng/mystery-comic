import Link from "next/link";

export default function WhosSpyPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
      <span className="text-5xl mb-6">🕵️</span>
      <h1 className="font-display text-3xl font-bold mb-2">Who&rsquo;s the Spy</h1>
      <p className="text-text-mist text-sm max-w-md mb-2">You and 6 AI suspects. Each has a secret word. Find the liar.</p>
      <p className="text-text-dim text-xs mb-8">1–8 players · 10 tokens · AI opponents with distinct personalities</p>
      <span className="bg-space-700 text-text-dim px-4 py-2 rounded-full text-xs font-mono">Coming Soon</span>
      <Link href="/games" className="mt-8 text-gold text-sm hover:underline">← Back to Lobby</Link>
    </div>
  );
}
