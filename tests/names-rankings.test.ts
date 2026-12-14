import { describe, expect, it } from "vitest";
import { reduce, type Action } from "@/lib/game/reducer";
import { createInitialState } from "@/lib/game/state";
import { cleanName, isValidName } from "@/lib/game/names";
import { sanitizeState } from "@/lib/storage/save";
import { flagOf, scoreOf, topBusinessName } from "@/lib/leaderboard/client";
import { countryFrom, parseSubmit } from "@/lib/leaderboard/server";
import type { GameState } from "@/lib/game/types";

const T0 = Date.UTC(2026, 11, 14, 12);
const run = (s: GameState, ...actions: Action[]) => actions.reduce((acc, a) => reduce(acc, a).state, s);

describe("names", () => {
  it("cleans invisible characters, markup and extra spaces", () => {
    expect(cleanName("  Nile​   Coffee <b> ")).toBe("Nile Coffee b");
    expect(cleanName("مقهى\u0000 النيل")).toBe("مقهى النيل");
    expect([...cleanName("x".repeat(50))].length).toBe(20);
    expect(cleanName(42)).toBe("");
    expect(isValidName("A")).toBe(false);
    expect(isValidName("Ab")).toBe(true);
  });

  it("renames a business and can restore its default name", () => {
    let s = run(createInitialState(T0), { type: "RENAME_BUSINESS", businessId: "coffee", name: "  Bean Bar " });
    expect(s.businesses.coffee.customName).toBe("Bean Bar");
    const bad = reduce(s, { type: "RENAME_BUSINESS", businessId: "coffee", name: "x" });
    expect(bad.state.businesses.coffee.customName).toBe("Bean Bar");
    expect(bad.events[0]).toMatchObject({ kind: "error", key: "toast.nameInvalid" });
    s = run(s, { type: "RENAME_BUSINESS", businessId: "coffee", name: "" });
    expect(s.businesses.coffee.customName).toBe("");
  });

  it("sets the player name only when valid", () => {
    const s0 = createInitialState(T0);
    expect(run(s0, { type: "SET_PLAYER_NAME", name: " " }).playerName).toBe("");
    expect(run(s0, { type: "SET_PLAYER_NAME", name: "Nile Ventures" }).playerName).toBe("Nile Ventures");
  });

  it("keeps valid names in saves and drops corrupt ones", () => {
    const s = run(createInitialState(T0), { type: "SET_PLAYER_NAME", name: "Nile" }, { type: "RENAME_BUSINESS", businessId: "coffee", name: "Bean Bar" });
    const back = sanitizeState(JSON.parse(JSON.stringify(s)), T0);
    expect(back.playerName).toBe("Nile");
    expect(back.businesses.coffee.customName).toBe("Bean Bar");
    const weird = sanitizeState({ ...s, playerName: 7, businesses: { coffee: { customName: "<x>" } } }, T0);
    expect(weird.playerName).toBe("");
    expect(weird.businesses.coffee.customName).toBe("");
  });
});

describe("rankings helpers", () => {
  const id = "3f2b8c1e-4a5d-4e6f-8a9b-0c1d2e3f4a5b";
  const token = "a".repeat(64);

  it("validates submissions", () => {
    expect(parseSubmit({ id, token, name: "Nile", business: null, total: 1234.7, ageHours: 2 })).toEqual({
      id, token, name: "Nile", business: null, total: 1234, ageHours: 2,
    });
    expect(parseSubmit({ id: "nope", token, name: "Nile", total: 1 })).toBeNull();
    expect(parseSubmit({ id, token: "short", name: "Nile", total: 1 })).toBeNull();
    expect(parseSubmit({ id, token, name: "Nile", total: -1 })).toBeNull();
    expect(parseSubmit({ id, token, name: "Nile", total: Number.NaN })).toBeNull();
    expect(parseSubmit({ id, token, name: "x".repeat(200), total: 1 })).toBeNull();
    expect(parseSubmit(null)).toBeNull();
  });

  it("reads the country only from the geo header", () => {
    expect(countryFrom(new Headers({ "x-vercel-ip-country": "eg" }))).toBe("EG");
    expect(countryFrom(new Headers({ "x-vercel-ip-country": "EGY" }))).toBe("ZZ");
    expect(countryFrom(new Headers())).toBe("ZZ");
  });

  it("scores lifetime profit and shows the best custom-named business", () => {
    let s = createInitialState(T0);
    expect(topBusinessName(s)).toBeNull();
    s = run(s, { type: "RENAME_BUSINESS", businessId: "coffee", name: "Bean Bar" });
    expect(topBusinessName(s)).toBe("Bean Bar");
    expect(scoreOf({ ...s, stats: { ...s.stats, coinsEarned: 99.9 } })).toBe(99);
    expect(flagOf("EG")).toBe("🇪🇬");
    expect(flagOf("ZZ")).toBe("🌍");
  });
});
