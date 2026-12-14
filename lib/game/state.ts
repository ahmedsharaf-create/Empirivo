import { BUSINESSES, BUSINESS_IDS } from "@/data/businesses";
import { emptyCounters, freshMissions } from "@/lib/missions/missions";
import type { BusinessId, BusinessState, GameState } from "./types";

export const SAVE_VERSION = 1;

export const STARTING = { coins: 500, gems: 10, level: 1, xp: 0 } as const;

export function createBusinessState(id: BusinessId): BusinessState {
  const cfg = BUSINESSES[id];
  return {
    customName: "",
    unlocked: cfg.unlock === null,
    level: 1,
    employees: 0,
    price: cfg.defaultPrice,
    upgrades: Object.fromEntries(cfg.upgrades.map((u) => [u.id, 0])),
    campaign: null,
    lastCampaignResult: null,
    totalRevenue: 0,
    totalProfit: 0,
    history: [],
  };
}

export function createInitialState(now: number): GameState {
  return {
    version: SAVE_VERSION,
    playerName: "",
    tutorialDone: false,
    coins: STARTING.coins,
    gems: STARTING.gems,
    xp: STARTING.xp,
    level: STARTING.level,
    skillPoints: 0,
    skills: { pricing: 0, operations: 0, negotiation: 0 },
    businesses: Object.fromEntries(BUSINESS_IDS.map((id) => [id, createBusinessState(id)])) as Record<
      BusinessId,
      BusinessState
    >,
    lessons: {},
    challenges: {},
    missions: freshMissions(now),
    achievements: {},
    stats: emptyCounters(),
    settings: { lang: "en", sound: true },
    pendingOffline: null,
    lastActive: now,
    createdAt: now,
  };
}
