import { BUSINESSES, BUSINESS_IDS } from "@/data/businesses";
import { CHALLENGES } from "@/data/challenges";
import { LESSONS } from "@/data/lessons";
import { MISSIONS } from "@/data/missions";
import { ACHIEVEMENTS } from "@/data/achievements";
import { emptyCounters } from "@/lib/missions/missions";
import { MAX_SKILL_RANK } from "@/lib/simulation/business";
import { MAX_PLAYER_LEVEL } from "@/lib/progression/levels";
import { createBusinessState, createInitialState, SAVE_VERSION } from "@/lib/game/state";
import { cleanName, isValidName } from "@/lib/game/names";
import type { BusinessState, Counters, GameState, HistoryPoint, OfflineReport, SkillId } from "@/lib/game/types";

export const SAVE_KEY = "empirivo.save";

type Unknown = Record<string, unknown>;

const isObj = (v: unknown): v is Unknown => typeof v === "object" && v !== null && !Array.isArray(v);

/** A finite number within [min, max], or the fallback. */
function num(v: unknown, fallback: number, min = 0, max = Number.MAX_SAFE_INTEGER): number {
  return typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback;
}
const int = (v: unknown, fallback: number, min = 0, max = Number.MAX_SAFE_INTEGER) =>
  Math.floor(num(v, fallback, min, max));

function counters(v: unknown): Counters {
  const base = emptyCounters();
  if (!isObj(v)) return base;
  for (const k of Object.keys(base) as (keyof Counters)[]) base[k] = num(v[k], 0);
  return base;
}

function history(v: unknown): HistoryPoint[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter(isObj)
    .map((p) => ({ t: num(p.t, 0), revenue: num(p.revenue, 0, -1e12, 1e12), profit: num(p.profit, 0, -1e12, 1e12) }))
    .slice(-36);
}

function business(id: (typeof BUSINESS_IDS)[number], v: unknown): BusinessState {
  const cfg = BUSINESSES[id];
  const d = createBusinessState(id);
  if (!isObj(v)) return d;
  const ups = isObj(v.upgrades) ? v.upgrades : {};
  const campaign = isObj(v.campaign) && cfg.campaigns.some((c) => c.id === (v.campaign as Unknown).campaignId)
    ? {
        campaignId: String(v.campaign.campaignId),
        startedAt: num(v.campaign.startedAt, 0),
        endsAt: num(v.campaign.endsAt, 0),
        cost: num(v.campaign.cost, 0),
        extraProfit: num(v.campaign.extraProfit, 0, -1e12, 1e12),
      }
    : null;
  const r = v.lastCampaignResult;
  return {
    unlocked: cfg.unlock === null ? true : v.unlocked === true,
    level: int(v.level, 1, 1, cfg.maxLevel),
    employees: int(v.employees, 0, 0, cfg.maxEmployees),
    price: num(v.price, cfg.defaultPrice, cfg.minPrice, cfg.maxPrice),
    customName: (() => {
      const n = cleanName(v.customName);
      return isValidName(n) ? n : "";
    })(),
    upgrades: Object.fromEntries(cfg.upgrades.map((u) => [u.id, int(ups[u.id], 0, 0, u.maxLevel)])),
    campaign,
    lastCampaignResult: isObj(r)
      ? {
          campaignId: String(r.campaignId ?? ""),
          cost: num(r.cost, 0),
          extraProfit: num(r.extraProfit, 0, -1e12, 1e12),
          success: r.success === true,
          finishedAt: num(r.finishedAt, 0),
        }
      : null,
    totalRevenue: num(v.totalRevenue, 0),
    totalProfit: num(v.totalProfit, 0, -1e15, 1e15),
    history: history(v.history),
  };
}

/**
 * Turn any parsed JSON into a valid GameState. Unknown keys are dropped, missing or
 * corrupt values fall back to defaults, numbers are clamped. Never throws.
 */
export function sanitizeState(raw: unknown, now: number): GameState {
  const d = createInitialState(now);
  if (!isObj(raw)) return d;

  const lessonIds = new Set(LESSONS.map((l) => l.id));
  const lessons: GameState["lessons"] = {};
  if (isObj(raw.lessons)) {
    for (const [k, v] of Object.entries(raw.lessons)) {
      if (lessonIds.has(k) && isObj(v) && v.completed === true) {
        const max = LESSONS.find((l) => l.id === k)?.questions.length ?? 0;
        const best = typeof v.bestScore === "number" && Number.isFinite(v.bestScore) ? Math.floor(v.bestScore) : 0;
        lessons[k] = { completed: true, bestScore: Math.max(0, Math.min(max, best)) };
      }
    }
  }

  const challenges: GameState["challenges"] = {};
  if (isObj(raw.challenges)) {
    for (const c of CHALLENGES) {
      const v = raw.challenges[c.id];
      if (isObj(v)) {
        challenges[c.id] = { completed: v.completed === true, bestScore: num(v.bestScore, 0, 0, 1), attempts: int(v.attempts, 0) };
      }
    }
  }

  const achievements: GameState["achievements"] = {};
  if (isObj(raw.achievements)) {
    for (const a of ACHIEVEMENTS) {
      const t = raw.achievements[a.id];
      if (typeof t === "number" && Number.isFinite(t) && t > 0) achievements[a.id] = t;
    }
  }

  const skillsRaw = isObj(raw.skills) ? raw.skills : {};
  const skills = Object.fromEntries(
    (Object.keys(d.skills) as SkillId[]).map((k) => [k, int(skillsRaw[k], 0, 0, MAX_SKILL_RANK)]),
  ) as Record<SkillId, number>;

  const m = isObj(raw.missions) ? raw.missions : {};
  const missionIds = new Set(MISSIONS.map((x) => x.id));
  const missions = {
    day: typeof m.day === "string" ? m.day : d.missions.day,
    progress: counters(m.progress),
    claimed: Array.isArray(m.claimed) ? [...new Set(m.claimed.filter((x): x is string => typeof x === "string" && missionIds.has(x)))] : [],
  };

  const settings = isObj(raw.settings) ? raw.settings : {};
  const po = raw.pendingOffline;
  const pendingOffline: OfflineReport | null =
    isObj(po) && num(po.coins, 0) > 0
      ? { seconds: int(po.seconds, 0), coins: Math.floor(num(po.coins, 0)), capped: po.capped === true }
      : null;

  const rawBiz = isObj(raw.businesses) ? raw.businesses : {};
  const lastActive = num(raw.lastActive, now);

  return {
    version: SAVE_VERSION,
    // Saves from before the tour existed belong to players who already know the game.
    tutorialDone: raw.tutorialDone !== false,
    playerName: isValidName(cleanName(raw.playerName)) ? cleanName(raw.playerName) : "",
    coins: num(raw.coins, d.coins),
    gems: int(raw.gems, d.gems),
    xp: num(raw.xp, 0),
    level: int(raw.level, 1, 1, MAX_PLAYER_LEVEL),
    skillPoints: int(raw.skillPoints, 0),
    skills,
    businesses: Object.fromEntries(BUSINESS_IDS.map((id) => [id, business(id, rawBiz[id])])) as GameState["businesses"],
    lessons,
    challenges,
    missions,
    achievements,
    stats: counters(raw.stats),
    settings: { lang: settings.lang === "ar" ? "ar" : "en", sound: settings.sound !== false },
    pendingOffline,
    // A timestamp from the future (clock changed) is treated as "now" so no time is lost or gained.
    lastActive: lastActive > now ? now : lastActive,
    createdAt: num(raw.createdAt, now),
  };
}

/** Upgrade older saves to the current shape. Only v1 exists so far. */
function migrate(raw: Unknown): Unknown {
  return raw;
}

export interface LoadResult {
  state: GameState;
  status: "new" | "loaded" | "recovered";
}

/** Parse a stored JSON string safely. Corrupt data yields a fresh game instead of a crash. */
export function parseSave(json: string | null, now: number): LoadResult {
  if (!json) return { state: createInitialState(now), status: "new" };
  try {
    const raw: unknown = JSON.parse(json);
    if (!isObj(raw) || typeof raw.version !== "number" || raw.version > SAVE_VERSION) {
      return { state: createInitialState(now), status: "recovered" };
    }
    return { state: sanitizeState(migrate(raw), now), status: "loaded" };
  } catch {
    return { state: createInitialState(now), status: "recovered" };
  }
}

export function serialize(state: GameState): string {
  return JSON.stringify(state);
}

export function loadFromStorage(now: number): LoadResult {
  try {
    return parseSave(window.localStorage.getItem(SAVE_KEY), now);
  } catch {
    // Storage blocked (private mode, disabled cookies): play without saving.
    return { state: createInitialState(now), status: "new" };
  }
}

export function saveToStorage(state: GameState): boolean {
  try {
    window.localStorage.setItem(SAVE_KEY, serialize(state));
    return true;
  } catch {
    return false;
  }
}

export function clearStorage(): void {
  try {
    window.localStorage.removeItem(SAVE_KEY);
  } catch {
    /* ignore */
  }
}
