import { SCENARIO, type ChallengeConfig, type ChallengeDecisions, type ChallengeMetric, type MarketConditions } from "@/data/challenges";
import { clamp, cogs, operatingProfit, grossProfit, priceDemandFactor, revenue, safe } from "@/lib/economy/formulas";

export interface ChallengeOutcome {
  demand: number; // customers who wanted to buy (per day)
  served: number;
  revenue: number;
  cogs: number;
  salaries: number;
  marketingCost: number;
  rent: number;
  expenses: number; // all costs: COGS + operating expenses
  profit: number;
  quality: number; // 0..100 service quality score
  margin: number; // 0..100 profit as % of revenue
}

/**
 * One simulated day of a challenge café.
 * quality = 50% "did customers get served" + 50% "how good were the ingredients".
 * Low-quality ingredients also make fewer people want to come.
 */
export function simulateChallengeDay(d: ChallengeDecisions, market: MarketConditions = {}): ChallengeOutcome {
  const M = { ...SCENARIO, ...market };
  const price = clamp(d.price, SCENARIO.minPrice, SCENARIO.maxPrice);
  const staff = clamp(Math.round(d.staff), 0, SCENARIO.maxStaff);
  const mk = SCENARIO.marketing[clamp(Math.round(d.marketing), 0, SCENARIO.marketing.length - 1)];
  const sup = SCENARIO.supplier[clamp(Math.round(d.supplier), 0, SCENARIO.supplier.length - 1)];

  const demand =
    M.baseCustomers *
    priceDemandFactor(price, M.referencePrice) *
    (1 + mk.boost) *
    (0.5 + 0.5 * sup.quality);
  const capacity = M.ownerCapacity + staff * M.capacityPerStaff;
  const served = Math.min(demand, capacity);

  const rev = revenue(served, price);
  const goods = cogs(served, sup.unitCost);
  const salaries = staff * M.salary;
  const opex = M.rent + salaries + mk.cost;
  const profit = operatingProfit(grossProfit(rev, goods), opex);
  const serviceLevel = demand > 0 ? served / demand : 1;

  return {
    demand: safe(demand),
    served: safe(served),
    revenue: rev,
    cogs: goods,
    salaries,
    marketingCost: mk.cost,
    rent: M.rent,
    expenses: safe(goods + opex),
    profit,
    quality: safe(100 * (0.5 * serviceLevel + 0.5 * sup.quality)),
    margin: rev > 0 ? safe((100 * profit) / rev) : 0,
  };
}

export function metricValue(o: ChallengeOutcome, m: ChallengeMetric): number {
  return o[m];
}

export interface ObjectiveStatus {
  metric: ChallengeMetric;
  kind: "min" | "max";
  target: number;
  value: number;
  met: boolean;
  /** 0..1 progress toward the target, for progress bars. */
  progress: number;
}

export function evaluateChallenge(config: ChallengeConfig, d: ChallengeDecisions) {
  const outcome = simulateChallengeDay(d, config.market);
  const objectives: ObjectiveStatus[] = config.objectives.map((ob) => {
    const value = metricValue(outcome, ob.metric);
    const met = ob.kind === "min" ? value >= ob.target : value <= ob.target;
    let progress: number;
    if (ob.kind === "min") progress = ob.target > 0 ? clamp(value / ob.target, 0, 1) : met ? 1 : 0;
    else progress = value <= ob.target ? 1 : clamp(ob.target / Math.max(value, 1e-9), 0, 1);
    return { ...ob, value, met, progress };
  });
  const success = objectives.every((o) => o.met);
  const score = objectives.reduce((a, o) => a + o.progress, 0) / Math.max(1, objectives.length);
  return { outcome, objectives, success, score };
}
