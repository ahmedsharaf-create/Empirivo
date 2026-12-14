"use client";

import { createElement, useCallback, useSyncExternalStore, type ComponentType } from "react";
import {
  formatCoins,
  formatDuration,
  formatNumber,
  formatPercent,
  formatPrice,
  pick,
  translate,
  type Params,
  type TranslationKey,
} from "@/lib/localization";
import { getServerSnapshot, getSnapshot, subscribe, type Snapshot } from "./store";
import { BUSINESSES } from "@/data/businesses";
import type { BusinessId, Lang, LocalizedText } from "./types";

/** Current game snapshot; null until the save has been loaded on the client. */
export function useSnapshot(): Snapshot | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** The game snapshot for screens rendered inside <GameGate> (always loaded). */
export function useGame(): Snapshot {
  const snap = useSnapshot();
  if (!snap) throw new Error("useGame must be used inside a loaded <GameGate>");
  return snap;
}

export interface I18n {
  lang: Lang;
  t: (key: TranslationKey, params?: Params) => string;
  l: (text: LocalizedText) => string;
  coins: (n: number) => string;
  num: (n: number, decimals?: number) => string;
  pct: (n: number, decimals?: number) => string;
  price: (n: number) => string;
  duration: (sec: number) => string;
  /** A business's display name: the player's custom name, or the default. */
  bname: (id: BusinessId) => string;
}

export function useI18n(): I18n {
  const snap = useSnapshot();
  const lang: Lang = snap?.game.settings.lang ?? "en";
  const t = useCallback((key: TranslationKey, params?: Params) => translate(lang, key, params), [lang]);
  return {
    lang,
    t,
    l: (text) => pick(lang, text),
    coins: (n) => formatCoins(n, lang),
    num: (n, d = 0) => formatNumber(n, lang, d),
    pct: (n, d = 0) => formatPercent(n, lang, d),
    price: (n) => formatPrice(n, lang),
    duration: (s) => formatDuration(s, lang),
    bname: (id) => snap?.game.businesses[id].customName || pick(lang, BUSINESSES[id].name),
  };
}

/**
 * Wrap a screen so it renders nothing until the save is loaded on the client.
 * (The layout always renders the page segment, which Next.js needs for instant navigation.)
 */
export function withGame<P extends object>(Inner: ComponentType<P>): ComponentType<P> {
  function Gated(props: P) {
    const snap = useSnapshot();
    return snap ? createElement(Inner, props) : null;
  }
  Gated.displayName = `withGame(${Inner.displayName ?? Inner.name})`;
  return Gated;
}
