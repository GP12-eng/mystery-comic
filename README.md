# 谜漫 (MysteryComic) — AI Mystery Comic Platform

An immersive AI-powered mystery game platform. Each puzzle is a visual comic story — solve mysteries, unlock comic panels, and ultimately generate a 15-second animated comic video when you crack the case.

**Built in 2 days. 1 person + Claude Code.**

## The Comic Experience

This isn't just text-based AI games. Every Turtle Soup puzzle has:

1. **Comic Story Generation** — AI generates a visual comic for each mystery. Characters, settings, and clues rendered as sequential art panels
2. **Progressive Unlock** — As the player asks the right questions and gets closer to the truth, locked comic panels reveal themselves. Each breakthrough = new visual
3. **15-Second Comic Video** — When the player solves the complete mystery, the full comic sequence is compiled into a 15s animated motion comic. The reward is visual, not just text

The ideal: a player starts with a single mysterious illustration, unlocks 4-6 comic panels through deduction, and finishes with a complete animated short that shows the full story.

## Games

| Game | Solo Mode | Multiplayer |
|------|-----------|-------------|
| Turtle Soup (海龟汤) | You vs AI host, comic panels unlock as you solve | 2-4 co-op |
| Who's the Spy (谁是卧底) | You + 6 AI players with distinct personalities | 4-8 players |
| Number Bomb (数字炸弹) | You vs AI opponent | 2-8 players |
| Murder Mystery (剧本杀) | You investigate, AI plays 5 suspects | 2-6 players |
| AI Chat (聊天) | Chat with AI characters | — |

## Business Model

- Free trial: 3 games
- Subscription: $5.99–$9.99/month via Stripe
- Multi-layer LLM caching keeps per-user cost under $0.05/month (~99% gross margin)

## Tech Stack

- **Frontend**: Next.js 15 + TypeScript + Tailwind CSS
- **Design System**: Nebula Noir (星云侦探社) — dark space + warm gold + glass morphism + Bento Grid
- **Comics**: AI-generated sequential art panels, progressive unlock system, 15s motion comic compilation
- **Payments**: Stripe
- **AI**: DeepSeek API with Redis caching

## Design

Dark-first, bento grid layout, CSS starfield animation, glass morphism sidebar. GPU-accelerated micro-interactions.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Built by

**GPI** — Solo developer. 6 products in 10 days with Claude Code.
