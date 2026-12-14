import { describe, expect, it } from "vitest";
import { CHALLENGES, SCENARIO, type ChallengeConfig, type ChallengeDecisions } from "@/data/challenges";
import { LESSONS } from "@/data/lessons";
import { evaluateChallenge, simulateChallengeDay } from "@/lib/simulation/challenge";

/** Every decision combination a player can reach with the challenge's controls. */
function* decisions(ch: ChallengeConfig): Generator<ChallengeDecisions> {
  const prices = ch.controls.includes("price")
    ? Array.from({ length: (SCENARIO.maxPrice - SCENARIO.minPrice) / SCENARIO.priceStep + 1 }, (_, i) => SCENARIO.minPrice + i * SCENARIO.priceStep)
    : [ch.start.price];
  const staffs = ch.controls.includes("staff") ? Array.from({ length: SCENARIO.maxStaff + 1 }, (_, i) => i) : [ch.start.staff];
  const mks = ch.controls.includes("marketing") ? [0, 1, 2, 3] : [ch.start.marketing];
  const sups = ch.controls.includes("supplier") ? [0, 1, 2] : [ch.start.supplier];
  for (const price of prices) for (const staff of staffs) for (const marketing of mks) for (const supplier of sups) yield { price, staff, marketing, supplier };
}

describe("business challenges", () => {
  it("has at least 10 challenges with unique ids and valid lesson links", () => {
    expect(CHALLENGES.length).toBeGreaterThanOrEqual(10);
    expect(new Set(CHALLENGES.map((c) => c.id)).size).toBe(CHALLENGES.length);
    for (const c of CHALLENGES) if (c.lesson) expect(LESSONS.some((l) => l.id === c.lesson)).toBe(true);
  });

  it.each(CHALLENGES.map((c) => [c.id, c] as const))("%s fails at the start but can be solved", (_id, ch) => {
    expect(evaluateChallenge(ch, ch.start).success).toBe(false);
    let solved = false;
    for (const d of decisions(ch)) if (evaluateChallenge(ch, d).success) { solved = true; break; }
    expect(solved).toBe(true);
  });

  it("market conditions change the simulated day", () => {
    const d = { price: 4, staff: 3, marketing: 0, supplier: 1 };
    expect(simulateChallengeDay(d, { rent: 350 }).profit).toBeCloseTo(simulateChallengeDay(d).profit - 200, 6);
    expect(simulateChallengeDay(d, { baseCustomers: 100 }).demand).toBeLessThan(simulateChallengeDay(d).demand);
    const o = simulateChallengeDay(d);
    expect(o.margin).toBeCloseTo((100 * o.profit) / o.revenue, 6);
  });
});
