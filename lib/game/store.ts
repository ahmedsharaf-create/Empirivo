"use client";

import { OFFLINE_MIN_SECONDS } from "./offline";
import { reduce, type Action } from "./reducer";
import { playSound, type SoundName } from "./sound";
import { SAVE_KEY, clearStorage, loadFromStorage, saveToStorage } from "@/lib/storage/save";
import type { GameEvent, GameState, Lang } from "./types";
import { clearIdentity } from "@/lib/leaderboard/client";

/**
 * Client-side game store, consumed with React's useSyncExternalStore.
 * It owns the game loop (1 tick / second), autosave and offline detection, so
 * React components stay purely presentational and the logic stays testable.
 */

export interface Toast {
  id: number;
  event: GameEvent;
}

export interface Snapshot {
  game: GameState;
  toasts: Toast[];
  /** Increments every tick; used to key small animations. */
  tick: number;
}

const TICK_MS = 1000;
const AUTOSAVE_MS = 5000;
const TOAST_MS = 3200;

type Listener = () => void;

let snapshot: Snapshot | null = null;
const listeners = new Set<Listener>();
let started = false;
let toastId = 0;
let lastSave = 0;

function emit() {
  for (const l of listeners) l();
}

function persist(force = false) {
  if (!snapshot) return;
  const now = Date.now();
  if (!force && now - lastSave < AUTOSAVE_MS) return;
  lastSave = now;
  saveToStorage(snapshot.game);
}

function applyDocumentLang(lang: Lang) {
  const html = document.documentElement;
  html.lang = lang;
  html.dir = lang === "ar" ? "rtl" : "ltr";
}

function soundFor(e: GameEvent): SoundName {
  switch (e.kind) {
    case "error":
      return "error";
    case "coins":
      return "coins";
    case "achievement":
    case "levelUp":
      return "fanfare";
    case "campaignDone":
      return e.result.success ? "success" : "tap";
    default:
      return "success";
  }
}

function pushToasts(events: GameEvent[], sound: boolean): Toast[] {
  if (!events.length || !snapshot) return snapshot?.toasts ?? [];
  const added = events.map((event) => ({ id: ++toastId, event }));
  for (const t of added) {
    window.setTimeout(() => dismissToast(t.id), t.event.kind === "achievement" || t.event.kind === "levelUp" ? TOAST_MS + 1200 : TOAST_MS);
  }
  if (sound) {
    // Play the most important sound only.
    const order: SoundName[] = ["fanfare", "error", "coins", "success", "tap"];
    const names = events.map(soundFor);
    playSound(order.find((n) => names.includes(n)) ?? "tap");
  }
  return [...snapshot.toasts, ...added].slice(-3);
}

export function dispatch(action: Action): void {
  if (!snapshot) return;
  const prev = snapshot.game;
  const { state, events } = reduce(prev, action);
  if (state === prev && !events.length) return;
  snapshot = {
    game: state,
    toasts: pushToasts(events, state.settings.sound),
    tick: action.type === "TICK" ? snapshot.tick + 1 : snapshot.tick,
  };
  if (state.settings.lang !== prev.settings.lang) applyDocumentLang(state.settings.lang);
  persist(action.type !== "TICK");
  emit();
}

export function dismissToast(id: number): void {
  if (!snapshot || !snapshot.toasts.some((t) => t.id === id)) return;
  snapshot = { ...snapshot, toasts: snapshot.toasts.filter((t) => t.id !== id) };
  emit();
}

/** One step of the loop: long gaps (sleeping laptop, background tab) become offline earnings. */
function step() {
  if (!snapshot) return;
  const now = Date.now();
  const gap = (now - snapshot.game.lastActive) / 1000;
  dispatch(gap > OFFLINE_MIN_SECONDS ? { type: "DETECT_OFFLINE", now } : { type: "TICK", now });
}

function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  const now = Date.now();
  const { state, status } = loadFromStorage(now);
  if (status === "recovered") {
    // Keep a copy of the unreadable save for debugging instead of silently destroying it.
    try {
      const bad = window.localStorage.getItem(SAVE_KEY);
      if (bad) window.localStorage.setItem(`${SAVE_KEY}.corrupt`, bad);
    } catch {
      /* ignore */
    }
  }
  snapshot = { game: state, toasts: [], tick: 0 };
  applyDocumentLang(state.settings.lang);
  // Offline earnings since the last session.
  dispatch({ type: "DETECT_OFFLINE", now });
  persist(true);

  window.setInterval(step, TICK_MS);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") step();
    else persist(true);
  });
  window.addEventListener("pagehide", () => persist(true));

  if (process.env.NODE_ENV !== "production") {
    // Development-only helpers, e.g. __empirivo.reset() in the browser console.
    (window as unknown as Record<string, unknown>).__empirivo = {
      reset: () => resetProgress(),
      state: () => snapshot?.game,
      dispatch,
      addCoins: (n: number) => {
        if (snapshot) snapshot = { ...snapshot, game: { ...snapshot.game, coins: snapshot.game.coins + n } };
        emit();
      },
    };
  }
  emit();
}

export function resetProgress(): void {
  clearStorage();
  clearIdentity();
  dispatch({ type: "RESET", now: Date.now() });
  persist(true);
}

export function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  start();
  return () => listeners.delete(listener);
}

export function getSnapshot(): Snapshot | null {
  return snapshot;
}

export function getServerSnapshot(): Snapshot | null {
  return null;
}
