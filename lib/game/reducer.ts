import { ACHIEVEMENTS } from "@/data/achievements";
import { BUSINESSES, BUSINESS_IDS } from "@/data/businesses";
import { CHALLENGES } from "@/data/challenges";
import { LESSONS } from "@/data/lessons";
import { MISSIONS } from "@/data/missions";
import { newlyUnlocked } from "@/lib/achievements/achievements";
import { clamp, safe } from "@/lib/economy/formulas";
import { missionStatus, refreshMissions } from "@/lib/missions/missions";
import { applyXp, levelReward } from "@/lib/progression/levels";
import {
  computeMetrics,
  hireCost,
  levelUpCost,
  MAX_SKILL_RANK,
  upgradeCost,
} from "@/lib/simulation/business";
import { calculateOffline } from "./offline";
import { cleanName, isValidName } from "./names";
import { createInitialState } from "./state";
import type { BusinessId, BusinessState, CounterKey, GameEvent, GameState, Lang, SkillId } from "./types";

/** Largest time step a single tick may simulate. Longer gaps go through offline earnings. */
export const MAX_TICK_SECONDS = 30;
/** How often (ms) a point is added to each business's revenue/profit chart. */
export const HISTORY_INTERVAL_MS = 30_000;
export const HISTORY_LENGTH = 36;
export const OFFLINE_DOUBLE_GEMS = 5;

export const XP_REWARDS = { upgrade: 10, hire: 15, businessLevel: 40, openBusiness: 60, campaign: 10 } as const;

export type Action =
  | { type: "TICK"; now: number }
  | { type: "DETECT_OFFLINE"; now: number }
  | { type: "COLLECT_OFFLINE"; double: boolean }
  | { type: "BUY_UPGRADE"; businessId: BusinessId; upgradeId: string }
  | { type: "HIRE"; businessId: BusinessId }
  | { type: "FIRE"; businessId: BusinessId }
  | { type: "LEVEL_UP_BUSINESS"; businessId: BusinessId }
  | { type: "OPEN_BUSINESS"; businessId: BusinessId }
  | { type: "SET_PRICE"; businessId: BusinessId; price: number }
  | { type: "LAUNCH_CAMPAIGN"; businessId: BusinessId; campaignId: string; now: number }
  | { type: "VIEW_REPORT" }
  | { type: "COMPLETE_LESSON"; lessonId: string; score: number }
  | { type: "CHALLENGE_ATTEMPT"; challengeId: string; score: number; success: boolean }
  | { type: "CLAIM_MISSION"; missionId: string }
  | { type: "SPEND_SKILL"; skill: SkillId }
  | { type: "SET_LANG"; lang: Lang }
  | { type: "SET_SOUND"; sound: boolean }
  | { type: "RENAME_BUSINESS"; businessId: BusinessId; name: string }
  | { type: "SET_PLAYER_NAME"; name: string }
  | { type: "SET_TUTORIAL"; done: boolean }
  | { type: "RESET"; now: number };

export interface ReduceResult {
  state: GameState;
  events: GameEvent[];
}

/** Does the player meet the requirement to open this business? */
export function isRequirementMet(state: GameState, id: BusinessId): boolean {
  const req = BUSINESSES[id].unlock;
  if (!req) return true;
  if (req.type === "playerLevel") return state.level >= req.level;
  return state.businesses[req.businessId ?? "coffee"].level >= req.level;
}

function bump(state: GameState, key: CounterKey, amount = 1): GameState {
  return {
    ...state,
    stats: { ...state.stats, [key]: state.stats[key] + amount },
    missions: { ...state.missions, progress: { ...state.missions.progress, [key]: state.missions.progress[key] + amount } },
  };
}

function withBusiness(state: GameState, id: BusinessId, patch: Partial<BusinessState>): GameState {
  return { ...state, businesses: { ...state.businesses, [id]: { ...state.businesses[id], ...patch } } };
}

function insufficient(state: GameState, cost: number): ReduceResult {
  return { state, events: [{ kind: "error", key: "toast.insufficient", params: { amount: Math.ceil(cost - state.coins) } }] };
}

/**
 * Advance the simulation by the time since the last tick.
 * Metrics are per hour, so a tick of dt seconds earns profit × dt / 3600.
 */
function tick(state: GameState, now: number): ReduceResult {
  const events: GameEvent[] = [];
  const dt = clamp((now - state.lastActive) / 1000, 0, MAX_TICK_SECONDS);
  const hours = dt / 3600;
  let coins = state.coins;
  let earnedTotal = 0;
  const businesses = { ...state.businesses };

  for (const id of BUSINESS_IDS) {
    const b = businesses[id];
    if (!b.unlocked) continue;
    const cfg = BUSINESSES[id];
    const m = computeMetrics(cfg, b, state.skills, now);
    const earned = safe(m.profit * hours);
    let campaign = b.campaign;
    let lastCampaignResult = b.lastCampaignResult;

    if (campaign) {
      if (now >= campaign.endsAt) {
        // Campaign finished: it succeeded if the extra profit paid back its cost.
        const result = {
          campaignId: campaign.campaignId,
          cost: campaign.cost,
          extraProfit: Math.round(campaign.extraProfit),
          success: campaign.extraProfit >= campaign.cost,
          finishedAt: now,
        };
        lastCampaignResult = result;
        campaign = null;
        events.push({ kind: "campaignDone", businessId: id, result });
      } else {
        const baseline = computeMetrics(cfg, b, state.skills, now, { marketingBoost: 0 });
        campaign = { ...campaign, extraProfit: campaign.extraProfit + safe((m.profit - baseline.profit) * hours) };
      }
    }

    let history = b.history;
    const last = history[history.length - 1];
    if (!last || now - last.t >= HISTORY_INTERVAL_MS || now < last.t) {
      history = [...history, { t: now, revenue: m.revenue, profit: m.profit }].slice(-HISTORY_LENGTH);
    }

    coins += earned;
    earnedTotal += Math.max(0, earned);
    businesses[id] = {
      ...b,
      campaign,
      lastCampaignResult,
      history,
      totalRevenue: b.totalRevenue + m.revenue * hours,
      totalProfit: b.totalProfit + earned,
    };
  }

  let next: GameState = {
    ...state,
    coins: Math.max(0, coins),
    businesses,
    lastActive: now,
    missions: refreshMissions(state.missions, now),
  };
  if (earnedTotal > 0) next = bump(next, "coinsEarned", earnedTotal);
  return { state: next, events };
}

function grantXp(state: GameState, amount: number, events: GameEvent[]): GameState {
  const { level, xp, gained } = applyXp(state.level, state.xp + amount);
  let next = { ...state, level, xp };
  for (const lvl of gained) {
    const r = levelReward(lvl);
    next = { ...next, gems: next.gems + r.gems, coins: next.coins + r.coins };
    events.push({ kind: "levelUp", level: lvl });
  }
  return next;
}

/** Runs after every action: unlock achievements (which grant gems). */
function postProcess(state: GameState, events: GameEvent[]): GameState {
  let next = state;
  // Loop because an achievement reward could in theory satisfy another achievement.
  for (let i = 0; i < 3; i++) {
    const ids = newlyUnlocked(next);
    if (!ids.length) break;
    const achievements = { ...next.achievements };
    let gems = next.gems;
    for (const id of ids) {
      achievements[id] = next.lastActive || Date.now();
      gems += ACHIEVEMENTS.find((a) => a.id === id)?.gems ?? 0;
      events.push({ kind: "achievement", id });
    }
    next = { ...next, achievements, gems };
  }
  return next;
}

function apply(state: GameState, action: Action): ReduceResult {
  const events: GameEvent[] = [];
  switch (action.type) {
    case "TICK":
      return tick(state, action.now);

    case "DETECT_OFFLINE": {
      const report = calculateOffline(state, action.now);
      // Always move the clock forward so the same gap can't be counted twice.
      const base = { ...state, lastActive: action.now, missions: refreshMissions(state.missions, action.now) };
      if (!report || report.coins <= 0) return { state: base, events };
      const prev = state.pendingOffline;
      const merged = prev
        ? { seconds: prev.seconds + report.seconds, coins: prev.coins + report.coins, capped: prev.capped || report.capped }
        : report;
      return { state: { ...base, pendingOffline: merged }, events };
    }

    case "COLLECT_OFFLINE": {
      const p = state.pendingOffline;
      if (!p) return { state, events };
      const canDouble = action.double && state.gems >= OFFLINE_DOUBLE_GEMS;
      const amount = canDouble ? p.coins * 2 : p.coins;
      let next: GameState = {
        ...state,
        pendingOffline: null,
        coins: state.coins + amount,
        gems: canDouble ? state.gems - OFFLINE_DOUBLE_GEMS : state.gems,
      };
      next = bump(next, "coinsEarned", amount);
      events.push({ kind: "coins", amount });
      return { state: next, events };
    }

    case "BUY_UPGRADE": {
      const b = state.businesses[action.businessId];
      const up = BUSINESSES[action.businessId].upgrades.find((u) => u.id === action.upgradeId);
      if (!b?.unlocked || !up) return { state, events };
      const lvl = b.upgrades[up.id] ?? 0;
      if (lvl >= up.maxLevel) return { state, events: [{ kind: "error", key: "toast.maxed" }] };
      const cost = upgradeCost(up, lvl);
      if (state.coins < cost) return insufficient(state, cost);
      let next = withBusiness({ ...state, coins: state.coins - cost }, action.businessId, {
        upgrades: { ...b.upgrades, [up.id]: lvl + 1 },
      });
      next = bump(next, "upgradesBought");
      next = grantXp(next, XP_REWARDS.upgrade, events);
      events.push({ kind: "success", key: "toast.upgraded", params: { level: lvl + 1 } });
      return { state: next, events };
    }

    case "HIRE": {
      const cfg = BUSINESSES[action.businessId];
      const b = state.businesses[action.businessId];
      if (!b?.unlocked) return { state, events };
      if (b.employees >= cfg.maxEmployees) return { state, events: [{ kind: "error", key: "toast.maxStaff" }] };
      const cost = hireCost(cfg, b.employees);
      if (state.coins < cost) return insufficient(state, cost);
      let next = withBusiness({ ...state, coins: state.coins - cost }, action.businessId, { employees: b.employees + 1 });
      next = bump(next, "employeesHired");
      next = grantXp(next, XP_REWARDS.hire, events);
      events.push({ kind: "success", key: "toast.hired" });
      return { state: next, events };
    }

    case "FIRE": {
      const b = state.businesses[action.businessId];
      if (!b?.unlocked || b.employees <= 0) return { state, events };
      events.push({ kind: "success", key: "toast.released" });
      return { state: withBusiness(state, action.businessId, { employees: b.employees - 1 }), events };
    }

    case "LEVEL_UP_BUSINESS": {
      const cfg = BUSINESSES[action.businessId];
      const b = state.businesses[action.businessId];
      if (!b?.unlocked) return { state, events };
      if (b.level >= cfg.maxLevel) return { state, events: [{ kind: "error", key: "toast.maxed" }] };
      const cost = levelUpCost(cfg, b.level);
      if (state.coins < cost) return insufficient(state, cost);
      let next = withBusiness({ ...state, coins: state.coins - cost }, action.businessId, { level: b.level + 1 });
      next = bump(next, "upgradesBought");
      next = grantXp(next, XP_REWARDS.businessLevel, events);
      events.push({ kind: "success", key: "toast.businessLevel", params: { level: b.level + 1 } });
      return { state: next, events };
    }

    case "OPEN_BUSINESS": {
      const cfg = BUSINESSES[action.businessId];
      const b = state.businesses[action.businessId];
      if (!b || b.unlocked) return { state, events };
      if (!isRequirementMet(state, action.businessId)) return { state, events: [{ kind: "error", key: "toast.locked" }] };
      if (state.coins < cfg.openCost) return insufficient(state, cfg.openCost);
      let next = withBusiness({ ...state, coins: state.coins - cfg.openCost }, action.businessId, { unlocked: true });
      next = grantXp(next, XP_REWARDS.openBusiness, events);
      events.push({ kind: "success", key: "toast.opened" });
      return { state: next, events };
    }

    case "SET_PRICE": {
      const cfg = BUSINESSES[action.businessId];
      const b = state.businesses[action.businessId];
      if (!b?.unlocked) return { state, events };
      // Snap to the configured price step to keep numbers readable.
      const snapped = Math.round(clamp(action.price, cfg.minPrice, cfg.maxPrice) / cfg.priceStep) * cfg.priceStep;
      const price = Math.round(snapped * 100) / 100;
      if (price === b.price) return { state, events };
      return { state: bump(withBusiness(state, action.businessId, { price }), "pricesChanged"), events };
    }

    case "LAUNCH_CAMPAIGN": {
      const cfg = BUSINESSES[action.businessId];
      const b = state.businesses[action.businessId];
      const c = cfg.campaigns.find((x) => x.id === action.campaignId);
      if (!b?.unlocked || !c) return { state, events };
      if (b.campaign && action.now < b.campaign.endsAt) {
        return { state, events: [{ kind: "error", key: "toast.campaignRunning" }] };
      }
      if (state.coins < c.cost) return insufficient(state, c.cost);
      let next = withBusiness({ ...state, coins: state.coins - c.cost }, action.businessId, {
        campaign: {
          campaignId: c.id,
          startedAt: action.now,
          endsAt: action.now + c.durationSec * 1000,
          cost: c.cost,
          extraProfit: 0,
        },
      });
      next = bump(next, "campaignsLaunched");
      next = grantXp(next, XP_REWARDS.campaign, events);
      events.push({ kind: "success", key: "toast.campaignStarted" });
      return { state: next, events };
    }

    case "VIEW_REPORT":
      return { state: bump(state, "reportsViewed"), events };

    case "COMPLETE_LESSON": {
      const lesson = LESSONS.find((l) => l.id === action.lessonId);
      if (!lesson) return { state, events };
      const total = lesson.questions.length;
      const score = Math.max(0, Math.min(total, Math.floor(Number.isFinite(action.score) ? action.score : 0)));
      const prev = state.lessons[lesson.id];
      if (prev?.completed) {
        // Practising again only improves the recorded best score; rewards are given once.
        if (score <= prev.bestScore) return { state, events };
        return { state: { ...state, lessons: { ...state.lessons, [lesson.id]: { completed: true, bestScore: score } } }, events };
      }
      let next: GameState = {
        ...state,
        lessons: { ...state.lessons, [lesson.id]: { completed: true, bestScore: score } },
        skillPoints: state.skillPoints + lesson.skillPoints,
      };
      next = bump(next, "lessonsCompleted");
      next = grantXp(next, lesson.xp, events);
      events.push({ kind: "success", key: "toast.lessonDone", params: { xp: lesson.xp, sp: lesson.skillPoints } });
      return { state: next, events };
    }

    case "CHALLENGE_ATTEMPT": {
      const ch = CHALLENGES.find((c) => c.id === action.challengeId);
      if (!ch) return { state, events };
      const prev = state.challenges[ch.id] ?? { completed: false, bestScore: 0, attempts: 0 };
      const firstWin = action.success && !prev.completed;
      let next: GameState = {
        ...state,
        challenges: {
          ...state.challenges,
          [ch.id]: {
            completed: prev.completed || action.success,
            bestScore: Math.max(prev.bestScore, clamp(action.score, 0, 1)),
            attempts: prev.attempts + 1,
          },
        },
      };
      if (firstWin) {
        next = { ...next, coins: next.coins + ch.reward.coins, gems: next.gems + ch.reward.gems };
        next = bump(next, "challengesCompleted");
        next = grantXp(next, ch.reward.xp, events);
        events.push({ kind: "success", key: "toast.challengeDone" });
      }
      return { state: next, events };
    }

    case "CLAIM_MISSION": {
      const mission = MISSIONS.find((m) => m.id === action.missionId);
      if (!mission || missionStatus(state.missions, mission) !== "ready") return { state, events };
      let next: GameState = {
        ...state,
        coins: state.coins + mission.reward.coins,
        gems: state.gems + mission.reward.gems,
        missions: { ...state.missions, claimed: [...state.missions.claimed, mission.id] },
      };
      next = grantXp(next, mission.reward.xp, events);
      events.push({ kind: "success", key: "toast.missionClaimed" });
      return { state: next, events };
    }

    case "SPEND_SKILL": {
      const rank = state.skills[action.skill] ?? 0;
      if (state.skillPoints < 1 || rank >= MAX_SKILL_RANK) return { state, events };
      events.push({ kind: "success", key: "toast.skillUp" });
      return {
        state: { ...state, skillPoints: state.skillPoints - 1, skills: { ...state.skills, [action.skill]: rank + 1 } },
        events,
      };
    }

    case "SET_LANG":
      return { state: { ...state, settings: { ...state.settings, lang: action.lang } }, events };

    case "RENAME_BUSINESS": {
      const b = state.businesses[action.businessId];
      if (!b) return { state, events };
      const name = cleanName(action.name);
      // An empty name restores the default; anything else must be a valid name.
      if (name && !isValidName(name)) {
        events.push({ kind: "error", key: "toast.nameInvalid" });
        return { state, events };
      }
      events.push({ kind: "success", key: "toast.renamed" });
      return { state: { ...state, businesses: { ...state.businesses, [action.businessId]: { ...b, customName: name } } }, events };
    }

    case "SET_PLAYER_NAME": {
      const name = cleanName(action.name);
      if (!isValidName(name)) {
        events.push({ kind: "error", key: "toast.nameInvalid" });
        return { state, events };
      }
      events.push({ kind: "success", key: "toast.playerNamed" });
      return { state: { ...state, playerName: name }, events };
    }

    case "SET_TUTORIAL":
      return state.tutorialDone === action.done ? { state, events } : { state: { ...state, tutorialDone: action.done }, events };

    case "SET_SOUND":
      return { state: { ...state, settings: { ...state.settings, sound: action.sound } }, events };

    case "RESET": {
      const fresh = createInitialState(action.now);
      // Keep display preferences; everything else starts over.
      return { state: { ...fresh, settings: state.settings }, events: [{ kind: "success", key: "toast.reset" }] };
    }
  }
}

export function reduce(state: GameState, action: Action): ReduceResult {
  const { state: next, events } = apply(state, action);
  if (next === state) return { state, events };
  return { state: postProcess(next, events), events };
}
