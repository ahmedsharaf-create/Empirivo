import { BUSINESSES } from "@/data/businesses";
import type { BusinessId, GameState, Lang } from "./types";

export const NAME_MIN = 2;
export const NAME_MAX = 20;

/**
 * Clean a user-typed name: Unicode-normalised, no control/invisible characters,
 * single spaces, at most NAME_MAX characters. The server applies the same rules.
 */
export function cleanName(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const chars = [...raw.normalize("NFKC").replace(/[\p{C}<>]/gu, "").replace(/\s+/g, " ").trim()];
  return chars.slice(0, NAME_MAX).join("").trim();
}

export function isValidName(name: string): boolean {
  return [...name].length >= NAME_MIN && [...name].length <= NAME_MAX;
}

/** The player's chosen name for a business, or its default name. */
export function businessName(state: GameState, id: BusinessId, lang: Lang): string {
  return state.businesses[id].customName || BUSINESSES[id].name[lang];
}
