import { BUSINESSES, BUSINESS_IDS } from "@/data/businesses";
import { computeMetrics } from "@/lib/simulation/business";
import type { GameState, OfflineReport } from "./types";

/** Offline earnings stop accumulating after 8 hours. */
export const OFFLINE_CAP_SECONDS = 8 * 60 * 60;
/** Gaps shorter than this are treated as normal play (e.g. a throttled background tab). */
export const OFFLINE_MIN_SECONDS = 30;

/**
 * Seconds elapsed since the last active session, made safe:
 * invalid timestamps, clocks moved backwards and absurd gaps all produce sane values.
 */
export function safeElapsedSeconds(lastActive: number, now: number): number {
  if (!Number.isFinite(lastActive) || !Number.isFinite(now) || lastActive <= 0) return 0;
  const sec = (now - lastActive) / 1000;
  if (!Number.isFinite(sec) || sec <= 0) return 0;
  return sec;
}

/**
 * Earnings while away. Uses each business's current profit rate without marketing
 * (campaigns only help while you play). Losses are not charged while offline.
 */
export function calculateOffline(state: GameState, now: number): OfflineReport | null {
  const elapsed = safeElapsedSeconds(state.lastActive, now);
  if (elapsed < OFFLINE_MIN_SECONDS) return null;
  const seconds = Math.min(elapsed, OFFLINE_CAP_SECONDS);
  let perHour = 0;
  for (const id of BUSINESS_IDS) {
    const b = state.businesses[id];
    if (!b.unlocked) continue;
    perHour += Math.max(0, computeMetrics(BUSINESSES[id], b, state.skills, now, { marketingBoost: 0 }).profit);
  }
  return { seconds: Math.floor(seconds), coins: Math.floor((perHour * seconds) / 3600), capped: elapsed > OFFLINE_CAP_SECONDS };
}
