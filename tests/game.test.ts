import { describe, expect, it } from "vitest";
import { LESSONS } from "@/data/lessons";
import { MISSIONS } from "@/data/missions";
import { CHALLENGES } from "@/data/challenges";
import { reduce, type Action } from "@/lib/game/reducer";
import { createInitialState } from "@/lib/game/state";
import { calculateOffline, OFFLINE_CAP_SECONDS, safeElapsedSeconds } from "@/lib/game/offline";
import { parseSave, sanitizeState, serialize } from "@/lib/storage/save";
import { applyXp, xpToNext } from "@/lib/progression/levels";
import { dayKey, refreshMissions } from "@/lib/missions/missions";
import { evaluateChallenge } from "@/lib/simulation/challenge";
import { en } from "@/lib/localization/en";
import { ar } from "@/lib/localization/ar";
import { formatDuration, translate } from "@/lib/localization";
import type { GameState } from "@/lib/game/types";

const T0 = new Date(2026, 11, 13, 12, 0, 0).getTime();
const run = (s: GameState, ...actions: Action[]) => actions.reduce((acc, a) => reduce(acc, a).state, s);

describe("starting state", () => {
  it("matches the design brief", () => {
    const s = createInitialState(T0);
    expect(s.coins).toBe(500);
    expect(s.gems).toBe(10);
    expect(s.level).toBe(1);
    expect(s.xp).toBe(0);
    expect(s.businesses.coffee.unlocked).toBe(true);
    expect(s.businesses.supermarket.unlocked).toBe(false);
    expect(s.businesses.restaurant.unlocked).toBe(false);
  });
});

describe("game loop", () => {
  it("earns coins over time", () => {
    const s = run(createInitialState(T0), { type: "TICK", now: T0 + 10_000 });
    // ≈600 coins per hour → 10 seconds earn ≈1.67 coins.
    expect(s.coins).toBeCloseTo(500 + 600 / 360, 1);
    expect(s.stats.coinsEarned).toBeCloseTo(600 / 360, 1);
  });

  it("caps a single tick and never goes backwards", () => {
    const s0 = createInitialState(T0);
    expect(run(s0, { type: "TICK", now: T0 - 5000 }).coins).toBe(500);
    expect(run(s0, { type: "TICK", now: T0 + 3_600_000 }).coins).toBeLessThan(600);
  });
});

describe("purchases", () => {
  it("buys upgrades, raising level and price, and refuses without funds", () => {
    let s = createInitialState(T0);
    s = run(s, { type: "BUY_UPGRADE", businessId: "coffee", upgradeId: "machine" });
    expect(s.businesses.coffee.upgrades.machine).toBe(1);
    expect(s.coins).toBe(440);
    expect(s.achievements["first-upgrade"]).toBeTruthy();
    const poor = { ...s, coins: 5 };
    const r = reduce(poor, { type: "BUY_UPGRADE", businessId: "coffee", upgradeId: "machine" });
    expect(r.state).toBe(poor);
    expect(r.events[0]).toMatchObject({ kind: "error", key: "toast.insufficient" });
  });

  it("hires employees, which raise salaries", () => {
    const s = run(createInitialState(T0), { type: "HIRE", businessId: "coffee" });
    expect(s.businesses.coffee.employees).toBe(1);
    expect(s.coins).toBe(380);
    expect(s.missions.progress.employeesHired).toBe(1);
  });

  it("snaps prices to the step and clamps to range", () => {
    let s = run(createInitialState(T0), { type: "SET_PRICE", businessId: "coffee", price: 4.6 });
    expect(s.businesses.coffee.price).toBe(4.5);
    s = run(s, { type: "SET_PRICE", businessId: "coffee", price: 999 });
    expect(s.businesses.coffee.price).toBe(12);
  });

  it("runs a marketing campaign and records its result", () => {
    let s = run(createInitialState(T0), { type: "HIRE", businessId: "coffee" }, { type: "HIRE", businessId: "coffee" });
    s = run(s, { type: "LAUNCH_CAMPAIGN", businessId: "coffee", campaignId: "flyers", now: T0 });
    expect(s.businesses.coffee.campaign).not.toBeNull();
    // Flyers last 20 minutes.
    for (let t = 1; t <= 20 * 60 + 1; t++) s = run(s, { type: "TICK", now: T0 + t * 1000 });
    expect(s.businesses.coffee.campaign).toBeNull();
    const r = s.businesses.coffee.lastCampaignResult!;
    expect(r.extraProfit).toBeGreaterThan(0);
    expect(r.success).toBe(r.extraProfit >= r.cost);
  });
});

describe("unlocks", () => {
  it("restaurant needs player level 3, then can be opened", () => {
    let s = { ...createInitialState(T0), coins: 5000 };
    expect(reduce(s, { type: "OPEN_BUSINESS", businessId: "restaurant" }).events[0]).toMatchObject({ key: "toast.locked" });
    s = { ...s, level: 3 };
    s = run(s, { type: "OPEN_BUSINESS", businessId: "restaurant" });
    expect(s.businesses.restaurant.unlocked).toBe(true);
    expect(s.achievements["business-owner"]).toBeTruthy();
  });

  it("supermarket needs coffee level 5", () => {
    let s = { ...createInitialState(T0), coins: 100_000 };
    for (let i = 0; i < 4; i++) s = run(s, { type: "LEVEL_UP_BUSINESS", businessId: "coffee" });
    expect(s.businesses.coffee.level).toBe(5);
    s = run(s, { type: "OPEN_BUSINESS", businessId: "supermarket" });
    expect(s.businesses.supermarket.unlocked).toBe(true);
  });
});

describe("progression", () => {
  it("levels up with leftover XP", () => {
    expect(xpToNext(1)).toBe(100);
    expect(applyXp(1, 280)).toEqual({ level: 3, xp: 5, gained: [2, 3] });
  });

  it("completes a lesson once and grants XP + skill point", () => {
    const id = LESSONS[0].id;
    let s = run(createInitialState(T0), { type: "COMPLETE_LESSON", lessonId: id, score: 4 });
    expect(s.lessons[id].completed).toBe(true);
    expect(s.skillPoints).toBe(1);
    expect(s.xp).toBe(LESSONS[0].xp);
    expect(s.lessons[id].bestScore).toBe(4);
    s = run(s, { type: "COMPLETE_LESSON", lessonId: id, score: 2 });
    expect(s.skillPoints).toBe(1);
    expect(s.xp).toBe(LESSONS[0].xp);
    expect(s.lessons[id].bestScore).toBe(4);
    s = run(s, { type: "SPEND_SKILL", skill: "pricing" });
    expect(s.skills.pricing).toBe(1);
    expect(s.skillPoints).toBe(0);
  });

  it("records practice-again improvements and clamps bad scores", () => {
    const id = LESSONS[1].id;
    let s = run(createInitialState(T0), { type: "COMPLETE_LESSON", lessonId: id, score: 1 });
    expect(s.lessons[id].bestScore).toBe(1);
    s = run(s, { type: "COMPLETE_LESSON", lessonId: id, score: 99 });
    expect(s.lessons[id].bestScore).toBe(LESSONS[1].questions.length);
    expect(s.skillPoints).toBe(1);
  });

  it("claims a mission only when ready, and only once", () => {
    let s = createInitialState(T0);
    expect(reduce(s, { type: "CLAIM_MISSION", missionId: "hire" }).state).toBe(s);
    s = run(s, { type: "HIRE", businessId: "coffee" }, { type: "CLAIM_MISSION", missionId: "hire" });
    expect(s.missions.claimed).toContain("hire");
    const coins = s.coins;
    s = run(s, { type: "CLAIM_MISSION", missionId: "hire" });
    expect(s.coins).toBe(coins);
  });

  it("missions reset on a new local day", () => {
    const m = { day: dayKey(T0), progress: { ...createInitialState(T0).missions.progress, employeesHired: 3 }, claimed: ["hire"] };
    expect(refreshMissions(m, T0 + 1000)).toBe(m);
    const next = refreshMissions(m, T0 + 24 * 3600 * 1000);
    expect(next.claimed).toEqual([]);
    expect(next.progress.employeesHired).toBe(0);
  });

  it("every mission references a real counter", () => {
    const counters = Object.keys(createInitialState(T0).stats);
    for (const m of MISSIONS) expect(counters).toContain(m.counter);
  });
});

describe("challenges", () => {
  it("starting decisions fail and a sensible plan succeeds", () => {
    for (const c of CHALLENGES) expect(evaluateChallenge(c, c.start).success).toBe(false);
    const [profit, demand, expenses] = CHALLENGES;
    expect(evaluateChallenge(profit, { ...profit.start, price: 4.5, staff: 3 }).success).toBe(true);
    expect(evaluateChallenge(demand, { ...demand.start, price: 4, marketing: 2 }).success).toBe(true);
    expect(evaluateChallenge(expenses, { ...expenses.start, staff: 3, marketing: 0, supplier: 1 }).success).toBe(true);
    // The cheapest supplier hurts quality too much.
    expect(evaluateChallenge(expenses, { ...expenses.start, staff: 3, marketing: 0, supplier: 0 }).success).toBe(false);
  });

  it("rewards only the first win", () => {
    const id = CHALLENGES[0].id;
    let s = run(createInitialState(T0), { type: "CHALLENGE_ATTEMPT", challengeId: id, score: 1, success: true });
    const coins = s.coins;
    s = run(s, { type: "CHALLENGE_ATTEMPT", challengeId: id, score: 1, success: true });
    expect(s.coins).toBe(coins);
    expect(s.challenges[id].attempts).toBe(2);
  });
});

describe("offline earnings", () => {
  it("handles invalid timestamps safely", () => {
    expect(safeElapsedSeconds(NaN, T0)).toBe(0);
    expect(safeElapsedSeconds(T0 + 1000, T0)).toBe(0);
    expect(safeElapsedSeconds(0, T0)).toBe(0);
  });

  it("pays for time away and caps at 8 hours", () => {
    const s = createInitialState(T0);
    const one = calculateOffline(s, T0 + 3600_000)!;
    expect(one.seconds).toBe(3600);
    expect(one.coins).toBeCloseTo(600, 0);
    const long = calculateOffline(s, T0 + 48 * 3600_000)!;
    expect(long.seconds).toBe(OFFLINE_CAP_SECONDS);
    expect(long.capped).toBe(true);
    expect(calculateOffline(s, T0 + 5000)).toBeNull();
  });

  it("collects (and can double with gems) exactly once", () => {
    let s = run(createInitialState(T0), { type: "DETECT_OFFLINE", now: T0 + 3600_000 });
    const pending = s.pendingOffline!.coins;
    s = run(s, { type: "COLLECT_OFFLINE", double: true });
    expect(s.coins).toBe(500 + pending * 2);
    // −5 gems to double, +3 from the "First 1,000 Coins" achievement it unlocks.
    expect(s.gems).toBe(8);
    expect(s.achievements["coins-1000"]).toBeTruthy();
    expect(run(s, { type: "COLLECT_OFFLINE", double: false }).coins).toBe(s.coins);
  });
});

describe("save system", () => {
  it("round-trips a save", () => {
    const s = run(createInitialState(T0), { type: "HIRE", businessId: "coffee" });
    expect(parseSave(serialize(s), T0).state).toEqual(s);
  });

  it("recovers from corrupt or foreign data without crashing", () => {
    expect(parseSave("{not json", T0).status).toBe("recovered");
    expect(parseSave("null", T0).state.coins).toBe(500);
    expect(parseSave(JSON.stringify({ version: 99 }), T0).status).toBe("recovered");
    const weird = sanitizeState(
      {
        version: 1,
        coins: "lots",
        gems: -4,
        level: 1e9,
        businesses: { coffee: { level: -3, employees: 999, price: NaN, upgrades: { machine: 50, hack: 3 } } },
        lessons: { "revenue-profit": { completed: true }, fake: { completed: true } },
        settings: { lang: "fr" },
        lastActive: T0 + 9e9,
      },
      T0,
    );
    expect(weird.coins).toBe(500);
    expect(weird.gems).toBe(0);
    expect(weird.level).toBe(50);
    expect(weird.businesses.coffee.level).toBe(1);
    expect(weird.businesses.coffee.employees).toBe(10);
    expect(weird.businesses.coffee.price).toBe(4);
    expect(weird.businesses.coffee.upgrades).not.toHaveProperty("hack");
    expect(weird.businesses.coffee.upgrades.machine).toBe(10);
    expect(Object.keys(weird.lessons)).toEqual(["revenue-profit"]);
    expect(weird.settings.lang).toBe("en");
    expect(weird.lastActive).toBe(T0);
  });

  it("reset returns to the starting state but keeps the language", () => {
    let s = run(createInitialState(T0), { type: "SET_LANG", lang: "ar" }, { type: "HIRE", businessId: "coffee" });
    s = run(s, { type: "RESET", now: T0 });
    expect(s.coins).toBe(500);
    expect(s.businesses.coffee.employees).toBe(0);
    expect(s.settings.lang).toBe("ar");
  });
});

describe("localization", () => {
  it("Arabic covers every key with the same placeholders", () => {
    for (const k of Object.keys(en) as (keyof typeof en)[]) {
      expect(ar[k], k).toBeTruthy();
      const ph = (str: string) => (str.match(/\{\w+\}/g) ?? []).sort().join();
      expect(ph(ar[k]), k).toBe(ph(en[k]));
    }
  });

  it("interpolates and formats", () => {
    expect(translate("en", "hud.level", { level: 3 })).toBe("Lv 3");
    expect(formatDuration(3725, "en")).toBe("1h 2m");
    expect(formatDuration(45, "ar")).toBe("٤٥ ث");
  });
});
