import { ACHIEVEMENTS } from "@/data/achievements";
import type { GameState } from "@/lib/game/types";

/** IDs of achievements whose condition is now met but were not unlocked before. */
export function newlyUnlocked(state: GameState): string[] {
  return ACHIEVEMENTS.filter((a) => !state.achievements[a.id] && a.check(state)).map((a) => a.id);
}
