/**
 * Core type definitions for Empirivo.
 * Game state is plain serialisable data so it can be saved to LocalStorage.
 */

export type Lang = "en" | "ar";

/** A string that exists in every supported language. */
export type LocalizedText = Record<Lang, string>;

export type BusinessId = "coffee" | "supermarket" | "restaurant";

/** What an upgrade level changes in the simulation. All values are per level; rates are per hour. */
export interface UpgradeEffect {
  /** +x multiplier on service capacity (units the shop can serve per second). */
  capacity?: number;
  /** +x multiplier on base customer demand. */
  demand?: number;
  /** +x multiplier on how much each employee adds to capacity. */
  employeeEfficiency?: number;
  /** +x multiplier on the "reference price" customers consider fair. */
  priceTolerance?: number;
  /** +x multiplier on the variable cost of each unit (negative = cheaper). */
  unitCost?: number;
  /** Flat extra fixed cost per hour. */
  fixedCost?: number;
}

export interface UpgradeConfig {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  baseCost: number;
  /** Cost multiplier applied for each level already purchased. */
  costGrowth: number;
  maxLevel: number;
  effect: UpgradeEffect;
}

export interface CampaignConfig {
  id: string;
  name: LocalizedText;
  cost: number;
  /** Extra demand while active, e.g. 0.4 = +40%. */
  demandBoost: number;
  durationSec: number;
}

export interface UnlockRequirement {
  type: "businessLevel" | "playerLevel";
  /** For businessLevel: which business must reach the level. */
  businessId?: BusinessId;
  level: number;
}

export interface BusinessConfig {
  id: BusinessId;
  name: LocalizedText;
  product: LocalizedText;
  /** Customers per hour at the reference price, before any boosts. */
  baseDemand: number;
  /** Units the owner alone can serve per hour. */
  baseCapacity: number;
  /** Capacity each employee adds (before efficiency upgrades). */
  capacityPerEmployee: number;
  /** Price customers consider "normal". Demand falls as price rises above it. */
  referencePrice: number;
  defaultPrice: number;
  minPrice: number;
  maxPrice: number;
  priceStep: number;
  /** Variable cost per unit sold (ingredients, packaging...). */
  unitCost: number;
  /** Fixed operating cost per hour (rent, utilities). */
  fixedCost: number;
  /** Salary per employee per hour. */
  salary: number;
  hireBaseCost: number;
  hireCostGrowth: number;
  maxEmployees: number;
  levelUpBaseCost: number;
  levelUpCostGrowth: number;
  maxLevel: number;
  /** Coins needed to open the business once requirements are met (0 = free). */
  openCost: number;
  unlock: UnlockRequirement | null;
  upgrades: UpgradeConfig[];
  campaigns: CampaignConfig[];
}

export interface ActiveCampaign {
  campaignId: string;
  startedAt: number;
  endsAt: number;
  cost: number;
  /** Extra operating profit earned thanks to the campaign so far. */
  extraProfit: number;
}

export interface CampaignResult {
  campaignId: string;
  cost: number;
  extraProfit: number;
  success: boolean;
  finishedAt: number;
}

export interface HistoryPoint {
  t: number;
  revenue: number; // per hour
  profit: number; // per hour
}

export interface LessonProgress {
  completed: boolean;
  /** Best number of practice questions answered right on the first try. */
  bestScore: number;
}

export interface BusinessState {
  /** Name chosen by the player ("" = default name). */
  customName: string;
  unlocked: boolean;
  level: number;
  employees: number;
  price: number;
  upgrades: Record<string, number>;
  campaign: ActiveCampaign | null;
  lastCampaignResult: CampaignResult | null;
  totalRevenue: number;
  totalProfit: number;
  history: HistoryPoint[];
}

export type SkillId = "pricing" | "operations" | "negotiation";

export type CounterKey =
  | "upgradesBought"
  | "employeesHired"
  | "lessonsCompleted"
  | "coinsEarned"
  | "reportsViewed"
  | "campaignsLaunched"
  | "pricesChanged"
  | "challengesCompleted";

export type Counters = Record<CounterKey, number>;

export interface MissionsState {
  /** Local calendar day (YYYY-MM-DD) the current mission set belongs to. */
  day: string;
  /** Counters accumulated since the daily reset. */
  progress: Counters;
  claimed: string[];
}

export interface ChallengeProgress {
  completed: boolean;
  bestScore: number;
  attempts: number;
}

export interface Settings {
  lang: Lang;
  sound: boolean;
}

export interface GameState {
  version: number;
  /** Empire / player name shown in rankings ("" = not chosen yet). */
  playerName: string;
  /** Whether the guided tour for new players was finished or skipped. */
  tutorialDone: boolean;
  coins: number;
  gems: number;
  xp: number;
  level: number;
  skillPoints: number;
  skills: Record<SkillId, number>;
  businesses: Record<BusinessId, BusinessState>;
  lessons: Record<string, LessonProgress>;
  challenges: Record<string, ChallengeProgress>;
  missions: MissionsState;
  achievements: Record<string, number>; // id -> unlocked timestamp
  /** Lifetime counters. */
  stats: Counters;
  settings: Settings;
  /** Offline earnings waiting to be collected (persisted so a refresh can't lose them). */
  pendingOffline: OfflineReport | null;
  lastActive: number;
  createdAt: number;
}

/** Transient UI feedback produced by the reducer (never persisted). */
export type GameEvent =
  | { kind: "success"; key: string; params?: Record<string, string | number> }
  | { kind: "error"; key: string; params?: Record<string, string | number> }
  | { kind: "achievement"; id: string }
  | { kind: "levelUp"; level: number }
  | { kind: "coins"; amount: number }
  | { kind: "campaignDone"; businessId: BusinessId; result: CampaignResult };

export interface OfflineReport {
  seconds: number;
  coins: number;
  capped: boolean;
}
