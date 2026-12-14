/**
 * Browser side of the rankings. Each device gets a random player id plus a secret token
 * (kept only in this browser, stored hashed on the server) so nobody else can post scores
 * under your name. Scores are the lifetime profit earned (stats.coinsEarned).
 */
import { BUSINESS_IDS } from "@/data/businesses";
import type { GameState } from "@/lib/game/types";
import type { Scope } from "./server";

export const PLAYER_KEY = "empirivo.player";
export const SYNC_INTERVAL_MS = 120_000;

export interface Identity {
  id: string;
  token: string;
}

export interface BoardRow {
  rank: number;
  name: string;
  business: string | null;
  country: string;
  score: number;
  me: boolean;
}

export interface Board {
  scope: Scope;
  country: string;
  weekStart: string;
  players: number;
  rows: BoardRow[];
  me: { rank: number; score: number } | null;
}

export type BoardResult = { ok: true; board: Board } | { ok: false; error: "offline" | "not_configured" | "unavailable" };

function randomHex(bytes: number): string {
  const a = new Uint8Array(bytes);
  crypto.getRandomValues(a);
  return Array.from(a, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function getIdentity(create: boolean): Identity | null {
  try {
    const raw = window.localStorage.getItem(PLAYER_KEY);
    if (raw) {
      const v = JSON.parse(raw) as Partial<Identity>;
      if (typeof v.id === "string" && typeof v.token === "string" && /^[0-9a-f]{64}$/.test(v.token)) return { id: v.id, token: v.token };
    }
    if (!create) return null;
    const fresh = { id: crypto.randomUUID(), token: randomHex(32) };
    window.localStorage.setItem(PLAYER_KEY, JSON.stringify(fresh));
    return fresh;
  } catch {
    return null;
  }
}

/** A reset starts a brand-new empire, so it also becomes a new player in the rankings. */
export function clearIdentity(): void {
  try {
    window.localStorage.removeItem(PLAYER_KEY);
  } catch {
    /* storage unavailable */
  }
}

/** The player's custom-named business that earned the most, shown under their name. */
export function topBusinessName(state: GameState): string | null {
  let best: { name: string; profit: number } | null = null;
  for (const id of BUSINESS_IDS) {
    const b = state.businesses[id];
    if (b.unlocked && b.customName && (!best || b.totalProfit > best.profit)) best = { name: b.customName, profit: b.totalProfit };
  }
  return best?.name ?? null;
}

export function scoreOf(state: GameState): number {
  return Math.max(0, Math.floor(state.stats.coinsEarned));
}

/** Send the current score. Does nothing until the player has chosen a name. */
export async function submitScore(state: GameState): Promise<boolean> {
  if (!state.playerName) return false;
  const identity = getIdentity(true);
  if (!identity) return false;
  try {
    const res = await fetch("/api/leaderboard", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...identity,
        name: state.playerName,
        business: topBusinessName(state),
        total: scoreOf(state),
        ageHours: Math.max(0, (state.lastActive - state.createdAt) / 3_600_000),
      }),
    });
    if (!res.ok) return false;
    const data = (await res.json()) as { ok?: boolean };
    return data.ok === true;
  } catch {
    return false;
  }
}

export async function fetchBoard(scope: Scope): Promise<BoardResult> {
  const identity = getIdentity(false);
  const qs = new URLSearchParams({ scope });
  if (identity) qs.set("player", identity.id);
  try {
    const res = await fetch(`/api/leaderboard?${qs}`, { cache: "no-store" });
    if (res.status === 503) return { ok: false, error: "not_configured" };
    if (!res.ok) return { ok: false, error: "unavailable" };
    const board = (await res.json()) as Board;
    if (!Array.isArray(board.rows)) return { ok: false, error: "unavailable" };
    return { ok: true, board };
  } catch {
    return { ok: false, error: "offline" };
  }
}

/** Regional-indicator flag emoji for a two-letter country code. */
export function flagOf(country: string): string {
  if (!/^[A-Z]{2}$/.test(country) || country === "ZZ") return "🌍";
  return String.fromCodePoint(...[...country].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}
