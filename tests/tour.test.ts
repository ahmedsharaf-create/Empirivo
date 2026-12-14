import { describe, expect, it } from "vitest";
import { reduce } from "@/lib/game/reducer";
import { createInitialState } from "@/lib/game/state";
import { sanitizeState } from "@/lib/storage/save";
import { translate, type TranslationKey } from "@/lib/localization";
import { TOUR_STEPS } from "@/components/game/Tour";

const T0 = Date.UTC(2026, 11, 14, 12);

describe("guided tour", () => {
  it("is shown to new players and can be finished or replayed", () => {
    const s0 = createInitialState(T0);
    expect(s0.tutorialDone).toBe(false);
    const done = reduce(s0, { type: "SET_TUTORIAL", done: true }).state;
    expect(done.tutorialDone).toBe(true);
    expect(reduce(done, { type: "SET_TUTORIAL", done: true }).state).toBe(done);
    expect(reduce(done, { type: "SET_TUTORIAL", done: false }).state.tutorialDone).toBe(false);
  });

  it("remembers progress in saves; saves from before the tour skip it", () => {
    const fresh = createInitialState(T0);
    expect(sanitizeState(JSON.parse(JSON.stringify(fresh)), T0).tutorialDone).toBe(false);
    const { tutorialDone: _omit, ...oldSave } = fresh;
    void _omit;
    expect(sanitizeState(oldSave, T0).tutorialDone).toBe(true);
  });

  it("has a title and text for every step in both languages", () => {
    for (const step of TOUR_STEPS) {
      for (const lang of ["en", "ar"] as const) {
        for (const part of ["title", "body"]) {
          const key = `tour.${step.id}.${part}` as TranslationKey;
          const text = translate(lang, key, { upgrade: "X" });
          expect(text).not.toBe(key);
          expect(text.trim().length).toBeGreaterThan(3);
        }
      }
    }
  });
});
