import Link from "next/link";

const GAMES = [
  { slug: "turtle-soup", name: "Turtle Soup", tag: "海龟汤", desc: "AI knows a dark secret. Ask 20 yes/no questions to crack the case.", players: "1–4 Players", color: "gold", ready: true },
  { slug: "number-bomb", name: "Number Bomb", tag: "数字炸弹", desc: "Guess the hidden number. Each wrong guess tightens the trap.", players: "1–8 Players", color: "ember", ready: false },
  { slug: "whos-spy", name: "Who's the Spy", tag: "谁是卧底", desc: "You and 6 AI suspects. Each has a secret word. Find the liar.", players: "1–8 Players", color: "violet", ready: false },
  { slug: "script-murder", name: "Script Murder", tag: "剧本杀", desc: "A body. Six suspects with secrets. Interrogate, deduce, accuse.", players: "1–6 Players", color: "rose", ready: false },
  { slug: "ai-chat", name: "AI Chat", tag: "角色聊天", desc: "Talk to characters with personality & memory. Your AI companion.", players: "1 Player", color: "aurora", ready: false },
];

const colorClasses: Record<string, { border: string; text: string; tag: string }> = {
  gold: { border: "hover:border-gold", text: "text-gold", tag: "text-gold/60" },
  ember: { border: "hover:border-ember", text: "text-ember", tag: "text-ember/60" },
  violet: { border: "hover:border-violet", text: "text-violet", tag: "text-violet/60" },
  rose: { border: "hover:border-rose", text: "text-rose", tag: "text-rose/60" },
  aurora: { border: "hover:border-aurora", text: "text-aurora", tag: "text-aurora/60" },
};

export default function GamesLobby() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-16">
      <Link href="/" className="inline-flex items-center gap-2 text-text-mist hover:text-gold transition-colors text-sm mb-8 min-h-[44px]">
        ← Back to Home
      </Link>
      <p className="font-mono text-gold/60 tracking-[0.2em] uppercase text-xs mb-2">Games</p>
      <h1 className="font-display text-3xl font-bold mb-10">Pick Your Mystery</h1>

      <div className="grid gap-4 sm:grid-cols-2">
        {GAMES.map((game) => {
          const c = colorClasses[game.color];
          return game.ready ? (
            <Link
              key={game.slug}
              href={`/games/${game.slug}`}
              className={`game-card p-6 group ${c.border}`}
            >
              <div className="flex items-start justify-between">
                <span className={`font-mono text-xs tracking-widest uppercase ${c.tag}`}>{game.tag}</span>
                <span className="text-xs text-text-dim font-mono">{game.players}</span>
              </div>
              <h3 className={`mt-3 font-display text-xl font-bold ${c.text}`}>{game.name}</h3>
              <p className="mt-2 text-sm text-text-mist">{game.desc}</p>
              <div className="mt-4 flex items-center gap-2">
                <span className="inline-block w-2 h-2 rounded-full bg-gold" />
                <span className="text-xs text-gold font-mono">Ready to Play</span>
              </div>
            </Link>
          ) : (
            <div key={game.slug} className="game-card p-6 opacity-50 cursor-not-allowed">
              <div className="flex items-start justify-between">
                <span className={`font-mono text-xs tracking-widest uppercase ${c.tag}`}>{game.tag}</span>
                <span className="text-xs text-text-dim font-mono">{game.players}</span>
              </div>
              <h3 className={`mt-3 font-display text-xl font-bold ${c.text}`}>{game.name}</h3>
              <p className="mt-2 text-sm text-text-mist">{game.desc}</p>
              <div className="mt-4">
                <span className="text-xs text-text-dim font-mono bg-space-700 px-2 py-1 rounded">Coming Soon</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
