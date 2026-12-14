# Empirivo: Business Tycoon — Project Status

_Last updated: Milestone 7 (per-hour economy + expanded Academy; checks: tsc, eslint, 39 unit tests, build, Playwright smoke)_

## Environment
- Node.js 22, npm 10. Next.js 16.5 (App Router, `cacheComponents`), React 19.3, TypeScript 5,
  Tailwind CSS 4, Lucide React, Vitest 5. No backend, no environment variables.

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
  skill points + skills, 3 challenges.
- [x] **M5 Localization & polish**: full Arabic translation, RTL layout, Arabic-Indic digits,
  toasts, synthesised sound effects, reduced-motion support, unit tests.
- [x] **M6 Build & deploy**: tests/lint/typecheck/build pass locally and on Vercel. See "Deployment" below.

## Quality checks (latest run)
- `npm test`: 37/37 passing (economy formulas, simulation, reducer, unlocks, offline earnings,
  save validation/corruption, missions reset, challenges, localization parity).
- `npm run lint`, `npm run typecheck`: clean. `npm run build`: success, all routes static.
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

## Known limitations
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
