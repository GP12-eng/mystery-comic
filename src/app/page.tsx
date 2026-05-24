"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const GAMES = [
  { slug: "turtle-soup", name: "Turtle Soup", tag: "海龟汤", desc: "AI knows a dark secret. You have 20 yes/no questions to crack it.", players: "1–4", color: "gold" as const, size: "lg" },
  { slug: "whos-spy", name: "Who's the Spy", tag: "谁是卧底", desc: "You and 6 AI suspects. Each has a secret word. Find the liar.", players: "1–8", color: "violet" as const, size: "md" },
  { slug: "number-bomb", name: "Number Bomb", tag: "数字炸弹", desc: "Guess the hidden number. Each wrong answer tightens the trap.", players: "1–8", color: "ember" as const, size: "sm" },
  { slug: "script-murder", name: "Script Murder", tag: "剧本杀", desc: "A body. Six AI suspects with secrets. Interrogate. Accuse. Solve.", players: "1–6", color: "rose" as const, size: "md" },
  { slug: "ai-chat", name: "AI Chat", tag: "角色聊天", desc: "Talk to characters from the games. Each has a personality, memory, and secrets.", players: "1", color: "aurora" as const, size: "sm" },
];

const colorMap = {
  gold: { border: "hover:border-gold", shadow: "hover:shadow-[0_8px_32px_rgba(232,184,109,0.12)]", text: "text-gold", tag: "text-gold/70", glow: "rgba(232,184,109,0.06)" },
  violet: { border: "hover:border-violet", shadow: "hover:shadow-[0_8px_32px_rgba(139,92,246,0.12)]", text: "text-violet", tag: "text-violet/70", glow: "rgba(139,92,246,0.06)" },
  ember: { border: "hover:border-ember", shadow: "hover:shadow-[0_8px_32px_rgba(248,113,113,0.12)]", text: "text-ember", tag: "text-ember/70", glow: "rgba(248,113,113,0.06)" },
  rose: { border: "hover:border-rose", shadow: "hover:shadow-[0_8px_32px_rgba(251,113,133,0.12)]", text: "text-rose", tag: "text-rose/70", glow: "rgba(251,113,133,0.06)" },
  aurora: { border: "hover:border-aurora", shadow: "hover:shadow-[0_8px_32px_rgba(45,212,191,0.1)]", text: "text-aurora", tag: "text-aurora/70", glow: "rgba(45,212,191,0.05)" },
};

const PLANS = [
  { tier: "Free", price: "$0", games: "40 tokens to start", chat: "-", extra: "Try all games. No credit card.", cta: "Sign Up", primary: false },
  { tier: "Basic", price: "$5.99", games: "All games unlimited", chat: "-", extra: "Single & multiplayer", cta: "Subscribe", primary: false },
  { tier: "Pro", price: "$9.99", games: "All games unlimited", chat: "AI Chat unlimited", extra: "Script Murder + Priority", cta: "Subscribe", primary: true },
];

export default function LandingPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ email: string; tokens?: number } | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("nebula_current_user");
    if (stored) setUser(JSON.parse(stored));
  }, []);

  const logout = () => {
    localStorage.removeItem("nebula_current_user");
    setUser(null);
    router.push("/");
  };

  return (
    <div>
      {/* ── Nav ── */}
      <nav className="sticky top-0 z-50 glass border-b border-white/5">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
          <Link href="/" className="font-display text-xl font-bold text-gold tracking-tight">
            NEBULA<span className="text-text-mist font-normal">noir</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/games" className="text-sm text-text-mist hover:text-gold transition-colors">Games</Link>
            <Link href="/pricing" className="text-sm text-text-mist hover:text-gold transition-colors">Pricing</Link>
            {user ? (
              <>
                <span className="text-xs text-gold font-mono">{user.tokens ?? 0} tokens</span>
                <span className="text-xs text-text-mist hidden sm:inline">{user.email}</span>
                <button onClick={logout} className="btn-ghost px-3 py-1.5 text-xs">Logout</button>
              </>
            ) : (
              <>
                <Link href="/login" className="btn-ghost px-4 py-1.5 text-sm">Login</Link>
                <Link href="/signup" className="btn-gold px-5 py-2 text-sm">Try Free</Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="nebula-bg relative px-4 py-32 text-center">
        <div className="relative z-10 max-w-3xl mx-auto">
          <p className="font-mono text-gold/60 tracking-[0.2em] uppercase text-xs mb-6">
            AI-Hosted Mystery Games
          </p>
          <h1 className="font-display text-5xl sm:text-7xl font-black tracking-tight text-text-white animate-fade-in-up">
            Mysteries You&rsquo;ve<br />
            <span className="text-gold">Never Played</span>
          </h1>
          <p className="mt-6 max-w-lg mx-auto text-text-mist text-base leading-relaxed">
            Chinese-inspired deduction games, hosted by AI. Play solo or with friends.
            40 free tokens on signup. No ads. No tracking.
          </p>
          <div className="mt-10 flex justify-center gap-4">
            <Link href="/signup" className="btn-gold px-8 py-3 text-base">
              PLAY FREE
            </Link>
            <Link href="/games" className="btn-ghost px-8 py-3 text-base">
              SEE GAMES
            </Link>
          </div>
        </div>
      </section>

      {/* ── Bento Grid Games ── */}
      <section className="mx-auto max-w-6xl px-4 py-24">
        <div className="mb-12 text-center">
          <p className="font-mono text-gold/60 tracking-[0.2em] uppercase text-xs mb-2">Games</p>
          <h2 className="font-display text-3xl font-bold">Pick Your Mystery</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Turtle Soup — large card, spans 2 cols */}
          <Link href="/games/turtle-soup" className={`game-card p-6 sm:col-span-2 lg:col-span-2 group ${colorMap.gold.border} ${colorMap.gold.shadow}`}>
            <div className="flex items-start justify-between">
              <span className={`font-mono text-xs tracking-widest uppercase ${colorMap.gold.tag}`}>海龟汤</span>
              <span className="text-xs text-text-dim font-mono">1–4 Players</span>
            </div>
            <h3 className={`mt-3 font-display text-2xl font-bold ${colorMap.gold.text}`}>Turtle Soup</h3>
            <p className="mt-2 text-sm text-text-mist max-w-md">{GAMES[0].desc}</p>
            <div className="mt-4 h-0.5 w-16 bg-gradient-to-r from-gold to-transparent" />
          </Link>

          {/* Who's the Spy */}
          <Link href="/games/whos-spy" className={`game-card p-6 lg:col-span-2 group ${colorMap.violet.border} ${colorMap.violet.shadow}`}>
            <div className="flex items-start justify-between">
              <span className={`font-mono text-xs tracking-widest uppercase ${colorMap.violet.tag}`}>谁是卧底</span>
              <span className="text-xs text-text-dim font-mono">1–8 Players</span>
            </div>
            <h3 className={`mt-3 font-display text-xl font-bold ${colorMap.violet.text}`}>Who&rsquo;s the Spy</h3>
            <p className="mt-2 text-sm text-text-mist">{GAMES[1].desc}</p>
            <p className="mt-3 text-[10px] font-mono text-text-dim uppercase tracking-wider">Coming Soon</p>
          </Link>

          {/* Number Bomb */}
          <Link href="/games/number-bomb" className={`game-card p-6 group ${colorMap.ember.border} ${colorMap.ember.shadow}`}>
            <span className={`font-mono text-xs tracking-widest uppercase ${colorMap.ember.tag}`}>数字炸弹</span>
            <h3 className={`mt-3 font-display text-lg font-bold ${colorMap.ember.text}`}>Number Bomb</h3>
            <p className="mt-2 text-xs text-text-mist">{GAMES[2].desc}</p>
            <p className="mt-3 text-[10px] font-mono text-text-dim uppercase tracking-wider">Coming Soon</p>
          </Link>

          {/* Script Murder */}
          <Link href="/games/script-murder" className={`game-card p-6 lg:col-span-2 group ${colorMap.rose.border} ${colorMap.rose.shadow}`}>
            <div className="flex items-start justify-between">
              <span className={`font-mono text-xs tracking-widest uppercase ${colorMap.rose.tag}`}>剧本杀</span>
              <span className="text-xs text-text-dim font-mono">1–6 Players</span>
            </div>
            <h3 className={`mt-3 font-display text-xl font-bold ${colorMap.rose.text}`}>Script Murder</h3>
            <p className="mt-2 text-sm text-text-mist">{GAMES[3].desc}</p>
            <p className="mt-3 text-[10px] font-mono text-text-dim uppercase tracking-wider">Coming Soon</p>
          </Link>

          {/* AI Chat */}
          <Link href="/chat" className={`game-card p-6 group ${colorMap.aurora.border} ${colorMap.aurora.shadow}`}>
            <span className={`font-mono text-xs tracking-widest uppercase ${colorMap.aurora.tag}`}>角色聊天</span>
            <h3 className={`mt-3 font-display text-lg font-bold ${colorMap.aurora.text}`}>AI Chat</h3>
            <p className="mt-2 text-xs text-text-mist">{GAMES[4].desc}</p>
            <p className="mt-3 text-[10px] font-mono text-text-dim uppercase tracking-wider">Coming Soon</p>
          </Link>
        </div>
      </section>

      {/* ── Pricing ── */}
      <section className="mx-auto max-w-5xl px-4 py-24">
        <div className="mb-12 text-center">
          <p className="font-mono text-gold/60 tracking-[0.2em] uppercase text-xs mb-2">Pricing</p>
          <h2 className="font-display text-3xl font-bold">Simple, Predictable</h2>
          <p className="mt-2 text-text-mist text-sm">40 free tokens. Then pick a plan. Cancel anytime.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3 max-w-3xl mx-auto">
          {PLANS.map((plan) => (
            <div
              key={plan.tier}
              className={`rounded-2xl p-8 ${
                plan.primary
                  ? "border border-gold/30 bg-space-800 shadow-[0_0_32px_rgba(232,184,109,0.06)]"
                  : "border border-white/5 bg-space-800"
              }`}
            >
              {plan.primary && (
                <span className="inline-block rounded-full bg-gold/15 text-gold px-3 py-0.5 text-[10px] font-mono uppercase tracking-wider mb-4">
                  Most Popular
                </span>
              )}
              <h3 className="font-display text-xl font-bold">{plan.tier}</h3>
              <p className="mt-3">
                <span className="font-display text-4xl font-black">{plan.price}</span>
                <span className="text-text-dim text-sm">/month</span>
              </p>
              <ul className="mt-6 space-y-2 text-sm text-text-mist">
                <li className="flex items-center gap-2"><span className="text-gold">&#10003;</span> {plan.games}</li>
                <li className="flex items-center gap-2"><span className={plan.primary ? "text-gold" : "text-text-dim"}>{plan.primary ? "✓" : "✗"}</span> {plan.chat}</li>
                <li className="flex items-center gap-2"><span className="text-gold">&#10003;</span> {plan.extra}</li>
              </ul>
              <Link
                href={plan.tier === "Free" ? "/signup" : "/pricing"}
                className={`mt-6 block rounded-xl py-3 text-center text-sm font-display font-bold transition-all ${
                  plan.primary
                    ? "btn-gold"
                    : "btn-ghost"
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>

        {/* Token packs */}
        <div className="mt-10 text-center">
          <p className="text-xs text-text-dim">
            Prefer one-time purchase?{" "}
            <Link href="/pricing" className="text-gold hover:underline">Token packs</Link> from $2.99
          </p>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-white/5 py-12 text-center">
        <p className="text-xs text-text-dim">
          &copy; 2026 Nebula Noir &middot; <Link href="/terms" className="hover:text-text-mist">Terms</Link> &middot; <Link href="/privacy" className="hover:text-text-mist">Privacy</Link>
        </p>
      </footer>
    </div>
  );
}
