"use client";

import { useState } from "react";

interface Plan {
  tier: string;
  price: string;
  subtitle: string;
  features: { label: string; included: boolean }[];
  priceId?: string;
  mode?: "subscription" | "payment";
  cta: string;
  highlight: boolean;
}

const PLANS: Plan[] = [
  {
    tier: "Free",
    price: "$0",
    subtitle: "40 tokens to start",
    features: [
      { label: "40 tokens on signup", included: true },
      { label: "All games playable", included: true },
      { label: "Single-player mode", included: true },
      { label: "Multiplayer mode", included: false },
      { label: "AI Chat", included: false },
      { label: "Script Murder", included: false },
    ],
    cta: "Sign Up Free",
    highlight: false,
  },
  {
    tier: "Basic",
    price: "$5.99",
    subtitle: "per month",
    features: [
      { label: "All games unlimited", included: true },
      { label: "Single-player mode", included: true },
      { label: "Multiplayer mode", included: true },
      { label: "AI Chat", included: false },
      { label: "Script Murder", included: false },
    ],
    priceId: "price_1TZlQPAxnk6ySdaWV070zEB0",
    mode: "subscription",
    cta: "Subscribe",
    highlight: false,
  },
  {
    tier: "Pro",
    price: "$9.99",
    subtitle: "per month",
    features: [
      { label: "All games unlimited", included: true },
      { label: "Single-player mode", included: true },
      { label: "Multiplayer mode", included: true },
      { label: "AI Chat unlimited", included: true },
      { label: "Script Murder (10/mo)", included: true },
    ],
    priceId: "price_1TZlQQAxnk6ySdaWAk8mXctS",
    mode: "subscription",
    cta: "Subscribe",
    highlight: true,
  },
];

function PlanCard({ plan }: { plan: Plan }) {
  const [loading, setLoading] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);

  const checkout = async () => {
    if (!plan.priceId || !plan.mode) {
      window.location.href = "/signup";
      return;
    }
    setLoading(true);
    const res = await fetch("/api/stripe/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ priceId: plan.priceId, mode: plan.mode }),
    });
    if (!res.ok) { setLoading(false); alert("Payment failed."); return; }
    const data = await res.json();
    window.location.href = data.url;
  };

  return (
    <div
      className={`relative rounded-2xl p-6 sm:p-8 transition-all ${plan.highlight ? "border border-gold/30 bg-space-800 shadow-[0_0_32px_rgba(232,184,109,0.06)]" : "border border-white/5 bg-space-800"}`}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      {plan.highlight && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 inline-block rounded-full bg-gold text-space-900 px-3 py-0.5 text-[10px] font-mono uppercase tracking-wider">Most Popular</span>
      )}

      <h3 className="font-display text-xl font-bold">{plan.tier}</h3>
      <p className="mt-2">
        <span className="font-display text-3xl sm:text-4xl font-black">{plan.price}</span>
        {plan.tier !== "Free" && <span className="text-text-dim text-sm">/mo</span>}
      </p>
      <p className="text-xs text-text-dim mt-0.5">{plan.subtitle}</p>

      <ul className="mt-5 space-y-2">
        {plan.features.map((f) => (
          <li key={f.label} className="flex items-center gap-2 text-sm">
            <span className={f.included ? "text-gold" : "text-text-dim/40"}>{f.included ? "✓" : "✗"}</span>
            <span className={f.included ? "text-text-mist" : "text-text-dim/40 line-through"}>{f.label}</span>
          </li>
        ))}
      </ul>

      <button
        onClick={checkout}
        disabled={loading}
        className={`mt-6 block w-full rounded-xl py-3 text-center text-sm font-display font-bold transition-all ${plan.highlight ? "btn-gold" : plan.tier === "Free" ? "btn-ghost" : "btn-ghost"} disabled:opacity-50`}
      >
        {loading ? "Redirecting..." : plan.cta}
      </button>

      {/* Hover tooltip — comparison summary */}
      {showTooltip && (
        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 translate-y-full z-20 w-56 rounded-xl border border-gold/20 bg-space-700 p-3 text-center shadow-xl animate-fade-in-up">
          <p className="text-[10px] font-mono text-gold/60 uppercase tracking-wider mb-1">
            {plan.tier === "Free" ? "Try before you buy" : plan.tier === "Basic" ? "Best for solo players" : "Full experience"}
          </p>
          <p className="text-xs text-text-mist">
            {plan.tier === "Free"
              ? "40 tokens ≈ 8 games. Perfect to discover what you like."
              : plan.tier === "Basic"
                ? "Unlimited games. No AI Chat. Great for puzzle lovers."
                : "Everything unlimited. Chat with AI characters. The complete package."}
          </p>
        </div>
      )}
    </div>
  );
}

export default function PricingPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-16">
      <div className="mb-12 text-center">
        <p className="font-mono text-gold/60 tracking-[0.2em] uppercase text-xs mb-2">Pricing</p>
        <h1 className="font-display text-3xl font-bold">Start Free, Upgrade When Ready</h1>
        <p className="mt-2 text-text-mist text-sm">No credit card required. 40 tokens on signup.</p>
        <p className="mt-1 text-text-dim text-xs">Test mode — use card 4242 4242 4242 4242</p>
      </div>

      {/* 3-column plans */}
      <div className="grid gap-4 sm:grid-cols-3 max-w-3xl mx-auto mb-16">
        {PLANS.map((plan) => (
          <PlanCard key={plan.tier} plan={plan} />
        ))}
      </div>

      {/* Token packs */}
      <div className="max-w-2xl mx-auto">
        <h3 className="font-display text-lg font-bold text-center mb-6">Need More Tokens? One-Time Packs</h3>
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { tokens: "100", price: "$2.99", pid: "price_1TZlQSAxnk6ySdaWhcNWnYK2" },
            { tokens: "500", price: "$9.99", pid: "price_1TZlQSAxnk6ySdaW8rwFtsVb" },
            { tokens: "2000", price: "$24.99", pid: "price_1TZlQTAxnk6ySdaWlZ8TD3In" },
          ].map((pack) => (
            <div key={pack.pid} className="rounded-xl border border-white/5 bg-space-800 p-5 text-center">
              <p className="font-display text-2xl font-black">{pack.tokens}</p>
              <p className="text-xs text-text-mist">tokens</p>
              <p className="mt-2 font-display text-xl font-bold">{pack.price}</p>
              <TokenBuyButton priceId={pack.pid} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function TokenBuyButton({ priceId }: { priceId: string }) {
  const [loading, setLoading] = useState(false);
  const buy = async () => {
    setLoading(true);
    const res = await fetch("/api/stripe/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ priceId, mode: "payment" }) });
    if (!res.ok) { setLoading(false); alert("Failed."); return; }
    const data = await res.json();
    window.location.href = data.url;
  };
  return <button onClick={buy} disabled={loading} className="btn-ghost w-full mt-4 py-2 text-xs disabled:opacity-50">{loading ? "..." : "Buy"}</button>;
}
