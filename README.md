# Empirivo: Business Tycoon

**Build Your Empire.** — PLAY • LEARN • GROW

A playable browser demo of an idle tycoon + business-education game. Run a Coffee Shop,
earn coins automatically, buy upgrades, hire staff, set prices, launch marketing campaigns,
read your profit & loss report, learn real business concepts in the Empire Academy and
solve business challenges. English and Arabic (full RTL) are supported.

> This is a web prototype that runs in desktop and mobile browsers (Chrome, Safari, Android).
> It is not a native app. Progress is stored in the browser's LocalStorage; there is no login or server.

## Features

- **Isometric city** (hand-built SVG, no image assets) with the Coffee Shop, a Supermarket
  (unlocks at Coffee Shop level 5) and a Restaurant (unlocks at player level 3). All three are fully playable.
- **Idle economy**: income every second, driven by business level, staff, equipment, price,
  demand and marketing. **Offline earnings** up to 8 hours.
- **Business dashboard**: overview, upgrades, team, pricing (with profit-per-price chart),
  marketing (with campaign success/failure), and a P&L report with a revenue/profit chart.
- **Empire Academy**: 8 business-management lessons (revenue vs. profit, fixed/variable costs, margin,
  break-even, pricing, staff capacity, marketing ROI, cash flow). Each has a multi-paragraph explanation,
  key points, formula, worked example, a common management mistake, an optional calculator and
  4 practice questions; first-try score is tracked and lessons can be practised again. Rewards
  (XP + Skill Points, which can never be bought). Skill Points unlock business skills.
- **10 challenges**: one-day café simulations with measurable goals, changing market conditions
  (competitor, rent rise, holiday rush, wage rise...), difficulty levels and a link to the related lesson.
- **Guided tour** for new players (skippable, replayable from Settings).
- **Your names**: rename each business and choose an empire name.
- **Rankings**: weekly league, country and all-time boards against real players (lifetime profit earned).
- **Daily missions**, **10 achievements**, player levels and XP.
- **Settings**: language, sound on/off (synthesised Web Audio, no files), reset progress.

## Getting started

Requirements: Node.js 20.9+ (22 recommended) and npm.

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:3000.

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm test` | Unit tests (Vitest): economy, reducer, saves, offline, missions, i18n |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |

No environment variables are required.

## Project structure

```
app/            Next.js App Router pages (Empire, Academy, Challenges, Missions, Profile)
components/     UI: game shell, city, dashboard, academy, challenges, missions, profile, ui
data/           Game content: businesses, upgrades, lessons, challenges, missions, achievements
lib/
  economy/      Core business formulas (revenue, COGS, margin, break-even…)
  simulation/   Business simulation + challenge simulation
  game/         State, reducer (all game rules), store (loop, autosave), hooks, sound
  progression/  Player levels / XP
  missions/     Daily mission reset + progress
  achievements/ Achievement checks
  storage/      Versioned, validated LocalStorage save
  localization/ English + Arabic dictionaries and number formatting
tests/          Vitest unit tests
```

All game rules live in pure TypeScript (`lib/`) and are unit-tested. React components only display
state and dispatch actions.

## Development helpers

In development builds the browser console exposes `__empirivo`:
`__empirivo.reset()`, `__empirivo.addCoins(1000)`, `__empirivo.state()`.
Players can reset progress from **Settings → Reset progress**.

## Deploying to Vercel

The app is a standard Next.js project. The game itself needs no configuration; the online Rankings
need two server-side environment variables (never `NEXT_PUBLIC_`):

- `EMPIRIVO_SUPABASE_URL`: your Supabase project URL
- `EMPIRIVO_SUPABASE_KEY`: its publishable (anon) key

Apply `supabase/migrations/20261214_empirivo_leaderboard.sql` to that project first.

**Option A — Git import (recommended):** push this folder to a GitHub repository, then in Vercel
choose **Add New → Project**, import the repository, keep the detected *Next.js* preset and deploy.

**Option B — Vercel CLI:**

```bash
npm i -g vercel
```

```bash
vercel login
```

```bash
vercel
```

```bash
vercel --prod
```

The first `vercel` creates a preview deployment; `vercel --prod` promotes to production.
