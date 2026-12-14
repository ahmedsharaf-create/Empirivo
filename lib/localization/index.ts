import type { Lang, LocalizedText } from "@/lib/game/types";
import { ar } from "./ar";
import { en, type Dictionary, type TranslationKey } from "./en";

export type { TranslationKey };

export const DICTIONARIES: Record<Lang, Dictionary> = { en, ar };

/** Arabic uses Arabic-Indic digits (٠١٢٣…) via the ar-EG locale. */
export const LOCALES: Record<Lang, string> = { en: "en-US", ar: "ar-EG" };

export type Params = Record<string, string | number>;

export function translate(lang: Lang, key: TranslationKey, params?: Params): string {
  const template = DICTIONARIES[lang][key] ?? en[key] ?? key;
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (_, k: string) => (k in params ? String(params[k]) : `{${k}}`));
}

export function pick(lang: Lang, text: LocalizedText): string {
  return text[lang] ?? text.en;
}

const formatters = new Map<string, Intl.NumberFormat>();
function nf(lang: Lang, opts: Intl.NumberFormatOptions): Intl.NumberFormat {
  const key = lang + JSON.stringify(opts);
  let f = formatters.get(key);
  if (!f) {
    f = new Intl.NumberFormat(LOCALES[lang], opts);
    formatters.set(key, f);
  }
  return f;
}

/** Plain number with a fixed number of decimals. */
export function formatNumber(n: number, lang: Lang, decimals = 0): string {
  const v = Number.isFinite(n) ? n : 0;
  return nf(lang, { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(v);
}

/**
 * Game-currency formatting: exact below 10,000, compact above (12.3K / ١٢٫٣ ألف).
 * Small values (< 100) keep one decimal when they have one, so rates like 2.4/s stay readable.
 */
export function formatCoins(n: number, lang: Lang): string {
  const v = Number.isFinite(n) ? n : 0;
  const abs = Math.abs(v);
  if (abs >= 10_000) return nf(lang, { notation: "compact", maximumFractionDigits: 1 }).format(v);
  if (abs < 100 && Math.round(abs * 10) % 10 !== 0) return nf(lang, { maximumFractionDigits: 1 }).format(v);
  return nf(lang, { maximumFractionDigits: 0 }).format(v);
}

export function formatPercent(n: number, lang: Lang, decimals = 0): string {
  const v = Number.isFinite(n) ? n : 0;
  return nf(lang, { style: "percent", maximumFractionDigits: decimals }).format(v / 100);
}

/** Price with two decimals at most (4.5, 12). */
export function formatPrice(n: number, lang: Lang): string {
  return nf(lang, { maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
}

/** Duration like "2h 5m" / "45s" in the current language. */
export function formatDuration(totalSeconds: number, lang: Lang): string {
  const s = Math.max(0, Math.floor(Number.isFinite(totalSeconds) ? totalSeconds : 0));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const f = (k: TranslationKey, v: number) => translate(lang, k, { n: formatNumber(v, lang) });
  if (d > 0) return h > 0 ? `${f("time.d", d)} ${f("time.h", h)}` : f("time.d", d);
  if (h > 0) return m > 0 ? `${f("time.h", h)} ${f("time.m", m)}` : f("time.h", h);
  if (m > 0) return sec > 0 ? `${f("time.m", m)} ${f("time.s", sec)}` : f("time.m", m);
  return f("time.s", sec);
}
