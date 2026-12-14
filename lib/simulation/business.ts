import {
  breakEvenUnits,
  clamp,
  cogs as cogsOf,
  grossProfit,
  operatingProfit,
  priceDemandFactor,
  profitMargin,
  revenue as revenueOf,
  safe,
  scaledCost,
} from "@/lib/economy/formulas";
import type { BusinessConfig, BusinessState, SkillId, UpgradeConfig } from "@/lib/game/types";

/** Each business level adds +12% demand and +12% capacity (a bigger, better-known shop). */
export const LEVEL_BONUS = 0.12;

/** Academy skills: earned with Skill Points (never purchasable). Bonus per rank. */
export const SKILL_BONUS: Record<SkillId, number> = {
  pricing: 0.05, // +5% price tolerance
  operations: 0.05, // +5% capacity
  negotiation: 0.05, // −5% unit cost
};
export const MAX_SKILL_RANK = 3;

export type BusinessStatus = "losing" | "atCapacity" | "idleCapacity" | "healthy";

/** All values are per second unless noted. */
export interface BusinessMetrics {
  demand: number; // customers who want to buy
  capacity: number; // customers the shop can serve
  unitsSold: number;
  price: number;
  referencePrice: number;
  unitCost: number;
  revenue: number;
  cogs: number;
  grossProfit: number;
  fixedCost: number;
  salaries: number;
  operatingExpenses: number;
  profit: number; // operating profit
  margin: number; // %
  breakEvenUnits: number | null; // units per second needed to cover fixed costs
  utilization: number; // 0..1 share of capacity used
  serviceLevel: number; // 0..1 share of customers actually served
  marketingBoost: number;
  status: BusinessStatus;
}

interface Modifiers {
  capacity: number;
  demand: number;
  employeeEfficiency: number;
  priceTolerance: number;
  unitCost: number;
  fixedCost: number;
}

/** Sum the per-level effects of every purchased upgrade. */
export function upgradeModifiers(config: BusinessConfig, state: BusinessState): Modifiers {
  const m: Modifiers = { capacity: 0, demand: 0, employeeEfficiency: 0, priceTolerance: 0, unitCost: 0, fixedCost: 0 };
  for (const up of config.upgrades) {
    const lvl = state.upgrades[up.id] ?? 0;
    if (lvl <= 0) continue;
    for (const key of Object.keys(m) as (keyof Modifiers)[]) {
      m[key] += (up.effect[key] ?? 0) * lvl;
    }
  }
  return m;
}

export function activeMarketingBoost(config: BusinessConfig, state: BusinessState, now: number): number {
  const c = state.campaign;
  if (!c || now >= c.endsAt) return 0;
  return config.campaigns.find((x) => x.id === c.campaignId)?.demandBoost ?? 0;
}

export interface MetricOptions {
  /** Override the price (used for "what if" estimates in the pricing panel). */
  price?: number;
  /** Override the employee count (used for hiring previews). */
  employees?: number;
  /** Force the marketing boost (0 = ignore any running campaign). */
  marketingBoost?: number;
}

/**
 * The heart of the simulation.
 *   demand   = baseDemand × upgrades × level × marketing × priceFactor
 *   capacity = (owner + employees × perEmployee × training) × equipment × level × skills
 *   unitsSold = min(demand, capacity)   ← you can't sell to customers you can't serve
 * Money then follows the standard formulas in lib/economy/formulas.ts.
 */
export function computeMetrics(
  config: BusinessConfig,
  state: BusinessState,
  skills: Record<SkillId, number>,
  now: number,
  opts: MetricOptions = {},
): BusinessMetrics {
  const mod = upgradeModifiers(config, state);
  const levelMult = 1 + LEVEL_BONUS * (Math.max(1, state.level) - 1);
  const price = clamp(opts.price ?? state.price, config.minPrice, config.maxPrice);
  const employees = Math.max(0, Math.floor(opts.employees ?? state.employees));
  const marketingBoost = opts.marketingBoost ?? activeMarketingBoost(config, state, now);

  const referencePrice = config.referencePrice * (1 + mod.priceTolerance + SKILL_BONUS.pricing * (skills.pricing ?? 0));

  const demand =
    config.baseDemand * (1 + mod.demand) * levelMult * (1 + marketingBoost) * priceDemandFactor(price, referencePrice);

  const staffCapacity = employees * config.capacityPerEmployee * (1 + mod.employeeEfficiency);
  const capacity =
    (config.baseCapacity + staffCapacity) *
    (1 + mod.capacity) *
    levelMult *
    (1 + SKILL_BONUS.operations * (skills.operations ?? 0));

  const unitsSold = Math.min(demand, capacity);

  // Variable cost per unit can never drop below 20% of its base value.
  const unitCost = Math.max(
    config.unitCost * 0.2,
    config.unitCost * (1 + mod.unitCost) * (1 - SKILL_BONUS.negotiation * (skills.negotiation ?? 0)),
  );

  const rev = revenueOf(unitsSold, price);
  const cost = cogsOf(unitsSold, unitCost);
  const gross = grossProfit(rev, cost);
  const fixedCost = config.fixedCost + mod.fixedCost;
  const salaries = employees * config.salary;
  const opex = fixedCost + salaries;
  const profit = operatingProfit(gross, opex);

  const utilization = capacity > 0 ? clamp(unitsSold / capacity, 0, 1) : 0;
  const serviceLevel = demand > 0 ? clamp(unitsSold / demand, 0, 1) : 1;

  let status: BusinessStatus = "healthy";
  if (profit < 0) status = "losing";
  else if (demand > capacity * 1.02) status = "atCapacity";
  else if (utilization < 0.6) status = "idleCapacity";

  return {
    demand: safe(demand),
    capacity: safe(capacity),
    unitsSold: safe(unitsSold),
    price,
    referencePrice,
    unitCost,
    revenue: rev,
    cogs: cost,
    grossProfit: gross,
    fixedCost,
    salaries,
    operatingExpenses: opex,
    profit,
    margin: profitMargin(profit, rev),
    // Fixed costs here include salaries: they don't change with each cup sold.
    breakEvenUnits: breakEvenUnits(opex, price, unitCost),
    utilization,
    serviceLevel,
    marketingBoost,
    status,
  };
}

export function upgradeCost(up: UpgradeConfig, currentLevel: number): number {
  return scaledCost(up.baseCost, up.costGrowth, currentLevel);
}

export function hireCost(config: BusinessConfig, employees: number): number {
  return scaledCost(config.hireBaseCost, config.hireCostGrowth, employees);
}

export function levelUpCost(config: BusinessConfig, level: number): number {
  return scaledCost(config.levelUpBaseCost, config.levelUpCostGrowth, level - 1);
}

/** Price that maximises profit right now (simple scan over the allowed price steps). */
export function bestPrice(config: BusinessConfig, state: BusinessState, skills: Record<SkillId, number>, now: number): number {
  let best = config.minPrice;
  let bestProfit = -Infinity;
  for (let p = config.minPrice; p <= config.maxPrice + 1e-9; p += config.priceStep) {
    const m = computeMetrics(config, state, skills, now, { price: p });
    if (m.profit > bestProfit + 1e-9) {
      bestProfit = m.profit;
      best = Math.round(p * 100) / 100;
    }
  }
  return best;
}
