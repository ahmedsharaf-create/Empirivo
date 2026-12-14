import { describe, expect, it } from "vitest";
import { BUSINESSES } from "@/data/businesses";
import {
  breakEvenUnits,
  cogs,
  grossProfit,
  operatingProfit,
  priceDemandFactor,
  profitMargin,
  revenue,
  safe,
  scaledCost,
} from "@/lib/economy/formulas";
import { bestPrice, computeMetrics, hireCost, upgradeCost } from "@/lib/simulation/business";
import { createBusinessState } from "@/lib/game/state";

const skills = { pricing: 0, operations: 0, negotiation: 0 };
const NOW = 1_000_000;

describe("core formulas", () => {
  it("computes revenue, COGS, gross and operating profit", () => {
    const rev = revenue(100, 4);
    const c = cogs(100, 1.5);
    expect(rev).toBe(400);
    expect(c).toBe(150);
    expect(grossProfit(rev, c)).toBe(250);
    expect(operatingProfit(250, 200)).toBe(50);
  });

  it("computes profit margin and guards zero revenue", () => {
    expect(profitMargin(200, 800)).toBe(25);
    expect(profitMargin(50, 0)).toBe(0);
    expect(profitMargin(50, NaN)).toBe(0);
  });

  it("computes break-even units and handles impossible cases", () => {
    expect(breakEvenUnits(600, 5, 2)).toBe(200);
    expect(breakEvenUnits(300, 4, 1.5)).toBe(120);
    expect(breakEvenUnits(300, 2, 2)).toBeNull();
    expect(breakEvenUnits(300, 1, 2)).toBeNull();
  });

  it("price factor: 1 at reference price, lower when expensive, capped when cheap", () => {
    expect(priceDemandFactor(4, 4)).toBeCloseTo(1);
    expect(priceDemandFactor(8, 4)).toBeLessThan(0.3);
    expect(priceDemandFactor(0.5, 4)).toBe(2);
    expect(priceDemandFactor(0, 4)).toBe(0);
  });

  it("scaled costs grow geometrically and safe() strips NaN", () => {
    expect(scaledCost(100, 1.5, 0)).toBe(100);
    expect(scaledCost(100, 1.5, 2)).toBe(225);
    expect(safe(NaN, 7)).toBe(7);
    expect(safe(Infinity)).toBe(0);
  });
});

describe("coffee shop simulation", () => {
  const cfg = BUSINESSES.coffee;

  it("starts at about 600 coins of profit per hour", () => {
    const m = computeMetrics(cfg, createBusinessState("coffee"), skills, NOW);
    expect(m.profit).toBeCloseTo(600, 0);
    expect(m.status).toBe("atCapacity");
  });

  it("employees raise capacity and expenses", () => {
    const base = createBusinessState("coffee");
    const a = computeMetrics(cfg, base, skills, NOW);
    const b = computeMetrics(cfg, { ...base, employees: 1 }, skills, NOW);
    expect(b.capacity).toBeGreaterThan(a.capacity);
    expect(b.operatingExpenses).toBeCloseTo(a.operatingExpenses + cfg.salary);
    expect(b.profit).toBeGreaterThan(a.profit); // demand was waiting
  });

  it("an extra employee without demand only adds cost", () => {
    const base = { ...createBusinessState("coffee"), employees: 5 };
    const a = computeMetrics(cfg, base, skills, NOW);
    const b = computeMetrics(cfg, { ...base, employees: 6 }, skills, NOW);
    expect(b.profit).toBeLessThan(a.profit);
  });

  it("higher prices reduce demand; extreme prices reduce profit", () => {
    const s = createBusinessState("coffee");
    const mid = computeMetrics(cfg, s, skills, NOW, { price: 4.5 });
    const high = computeMetrics(cfg, s, skills, NOW, { price: 12 });
    const low = computeMetrics(cfg, s, skills, NOW, { price: 1 });
    expect(high.demand).toBeLessThan(mid.demand);
    expect(high.profit).toBeLessThan(mid.profit);
    expect(low.profit).toBeLessThan(0);
  });

  it("finds a best price within the allowed range", () => {
    const p = bestPrice(cfg, createBusinessState("coffee"), skills, NOW);
    expect(p).toBeGreaterThanOrEqual(4);
    expect(p).toBeLessThanOrEqual(5.5);
  });

  it("upgrades change performance", () => {
    const s = createBusinessState("coffee");
    const a = computeMetrics(cfg, s, skills, NOW);
    const b = computeMetrics(cfg, { ...s, upgrades: { ...s.upgrades, machine: 2 } }, skills, NOW);
    expect(b.capacity).toBeCloseTo(a.capacity * 1.4);
    const c = computeMetrics(cfg, { ...s, upgrades: { ...s.upgrades, decor: 1 } }, skills, NOW);
    expect(c.demand).toBeCloseTo(a.demand * 1.1);
  });

  it("marketing boosts demand only while the campaign runs", () => {
    const s = {
      ...createBusinessState("coffee"),
      campaign: { campaignId: "flyers", startedAt: NOW, endsAt: NOW + 60_000, cost: 60, extraProfit: 0 },
    };
    const during = computeMetrics(cfg, s, skills, NOW + 1000);
    const after = computeMetrics(cfg, s, skills, NOW + 61_000);
    expect(during.demand).toBeCloseTo(after.demand * 1.3);
  });

  it("upgrade and hiring prices increase", () => {
    const up = cfg.upgrades[0];
    expect(upgradeCost(up, 1)).toBeGreaterThan(upgradeCost(up, 0));
    expect(hireCost(cfg, 3)).toBeGreaterThan(hireCost(cfg, 2));
  });
});

describe("academy content", () => {
  it("every lesson has deep content and valid practice questions in both languages", async () => {
    const { LESSONS } = await import("@/data/lessons");
    expect(LESSONS.length).toBeGreaterThanOrEqual(8);
    expect(new Set(LESSONS.map((l) => l.id)).size).toBe(LESSONS.length);
    for (const lesson of LESSONS) {
      expect(lesson.sections.length).toBeGreaterThanOrEqual(3);
      expect(lesson.keyPoints.length).toBeGreaterThanOrEqual(3);
      expect(lesson.questions.length).toBeGreaterThanOrEqual(4);
      for (const q of lesson.questions) {
        expect(q.correct).toBeGreaterThanOrEqual(0);
        expect(q.correct).toBeLessThan(q.options.length);
        for (const text of [q.question, q.explanation, ...q.options]) {
          expect(text.en.trim()).not.toBe("");
          expect(text.ar.trim()).not.toBe("");
        }
      }
    }
  });
});
