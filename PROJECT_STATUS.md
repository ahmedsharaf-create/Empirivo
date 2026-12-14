# Empirivo: Business Tycoon — Project Status

_Last updated: Milestone 9 (guided tour for new players; checks: tsc, eslint, 61 unit tests, build, Playwright tour walk-through)_

## Environment
- Node.js 22, npm 10. Next.js 16.5 (App Router, `cacheComponents`), React 19.3, TypeScript 5,
  Tailwind CSS 4, Lucide React, Vitest 5.
- Rankings backend: Supabase (free plan), project `pyramids-express-demo` (shared with another app,
  isolated in its own `empirivo` schema). Vercel env vars (server-only): `EMPIRIVO_SUPABASE_URL`,
  `EMPIRIVO_SUPABASE_KEY` (publishable key). Without them the game works and Rankings says "not available".

## Milestones
- [x] **M0 Inspect & plan**: empty directory, scaffolded with create-next-app.
- [x] **M1 Visual foundation**: brand theme, rounded game font (Baloo Bhaijaan 2, Latin + Arabic), HUD,
  side rail (desktop) + bottom tab bar (mobile), isometric SVG city with animated cars, fountain, clouds.
- [x] **M2 Playable Coffee Shop**: simulation engine, idle income, dashboard (overview, upgrades, team,
  pricing, marketing, report), charts. Supermarket and Restaurant are fully playable once opened.
- [x] **M3 Persistence & progression**: versioned LocalStorage save with sanitising, autosave (actions,
  every 5 s, tab hide), offline earnings (8 h cap), XP/levels, daily missions, 10 achievements.
- [x] **M4 Education & challenges**: 8 Academy lessons (explanation, key points, formula, example,
  common mistake, 4 practice questions each, best first-try score, practice again), calculators,
  skill points + skills, 10 challenges.
- [x] **M5 Localization & polish**: full Arabic translation, RTL layout, Arabic-Indic digits,
  toasts, synthesised sound effects, reduced-motion support, unit tests.
- [x] **M6 Build & deploy**: tests/lint/typecheck/build pass locally and on Vercel. See "Deployment" below.
- [x] **M7 Per-hour economy + Academy v2**: all rates per hour; 8 lessons with 4 practice questions each.
- [x] **M8 Challenges, names, rankings**: 7 new challenges (competitor, rent rise, premium brand, holiday
  rush, lean budget, wage rise, market leader) with market conditions, difficulty and related lesson;
  players name each business and their empire; Rankings page with weekly league (resets Monday 00:00 UTC),
  country and all-time boards, scored on lifetime profit earned.
- [x] **M9 Guided tour**: 12-step spotlight tour for new players (HUD, café, management idea, unlocks,
  Academy, Challenges, Missions, Rankings, Settings, first goal). Skippable (button or Esc), shown once,
  replayable from Settings, ends by opening the café. Saves from before the tour don't show it.

## Quality checks (latest run)
- `npm test`: 61/61 passing (incl. every challenge is solvable and fails at its start, names, rankings helpers) (economy formulas, simulation, reducer, unlocks, offline earnings,
  save validation/corruption, missions reset, challenges, localization parity).
- `npm run lint`, `npm run typecheck`: clean. `npm run build`: success, all pages static, `/api/leaderboard` dynamic.
- Supabase functions tested with temporary rows (insert, wrong token, throttle, impossible score, name cleaning, weekly/country boards), then deleted.
- Browser play-through (Playwright, dev + production server, 390px): idle income, upgrade,
  hire, price change, campaign, insufficient-funds message, lesson, challenge win, mission claim,
  achievements, reload persistence, offline popup with 8 h cap, Arabic RTL, no horizontal overflow
  at 360/390/430 px, no console errors.

## Design notes
- **Simulation**: units sold = min(demand, capacity). Demand falls with price (constant elasticity 2.2);
  capacity grows with staff and equipment. Profit = revenue − COGS − (rent + salaries). All rates are **per hour** (economy slowed ~12× for a more strategic pace). Start ≈ 600 coins/hour;
  campaigns last 20 min – 2 h; offline earnings still capped at 8 h.
- **Marketing** succeeds when the extra profit it produced exceeds its cost. If the shop is at full
  capacity, extra demand can't be served, and the UI warns about this (an intentional lesson).
- **Mission reset**: missions reset when the device's local calendar date changes (checked on load
  and every tick). Client-side only; changing the device clock can reset them early. Acceptable for a demo.
- **Skill Points / XP** come only from lessons, missions, challenges and gameplay; nothing sells them.
  Gems can only double offline earnings.

- **Rankings**: the browser never talks to Supabase. `/api/leaderboard` (Vercel function) calls two
  `SECURITY DEFINER` functions (`public.empirivo_submit`, `public.empirivo_leaderboard`); the table
  `empirivo.players` is in an unexposed schema with RLS on and no policies. Each device has a random
  id + secret token (stored hashed). Country comes from Vercel's `x-vercel-ip-country` header.
  Sanity checks: names cleaned (2–20 chars), totals never decrease, one update per 10 s, and a total
  can't grow faster than 300k coins/hour of real time (2× the best possible empire, to allow
  gem-doubled offline earnings). SQL: `supabase/migrations/20261214_empirivo_leaderboard.sql`.

## Known limitations
- Rankings are client-reported: the checks stop impossible scores, not a determined cheater who stays
  under the limits. Names are not filtered for offensive words. Progress is per device (no accounts).
- Two open tabs of the game write to the same save; the last tab to save wins.
- Sound plays only after the first user interaction (browser autoplay rules).
- No cloud save or accounts (out of scope for the demo).

## Deployment
- GitHub: https://github.com/ahmedsharaf-create/Empirivo (branch `main`).
- Vercel project `empirivo` (team "Ahmed Sharaf's projects"), linked to the GitHub repo.
  Every push to `main` deploys to production; other branches get preview deployments.
- Production URL: **https://empirivo.vercel.app** (first deployment `dpl_GCtV4wPtsTsuby7mC1goJPAFEc1c`, state READY).
- If the site asks visitors to log in, turn off Vercel Authentication for production in
  Project Settings → Deployment Protection.
