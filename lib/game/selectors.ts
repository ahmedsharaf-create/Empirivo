import { BUSINESSES, BUSINESS_IDS } from "@/data/businesses";
import { computeMetrics, type BusinessMetrics } from "@/lib/simulation/business";
import type { BusinessId, GameState } from "./types";

/**
 * "Now" for rendering = time of the last tick. Using it instead of Date.now()
 * keeps render functions pure and makes every component agree on the same instant.
 */
export const nowOf = (s: GameState) => s.lastActive;

export function metricsOf(s: GameState, id: BusinessId, opts?: Parameters<typeof computeMetrics>[4]): BusinessMetrics {
  return computeMetrics(BUSINESSES[id], s.businesses[id], s.skills, nowOf(s), opts);
}

/** Combined profit per second of every open business. */
export function empireIncome(s: GameState): number {
  let total = 0;
  for (const id of BUSINESS_IDS) if (s.businesses[id].unlocked) total += metricsOf(s, id).profit;
  return total;
}

export function unlockedCount(s: GameState): number {
  return BUSINESS_IDS.filter((id) => s.businesses[id].unlocked).length;
}
