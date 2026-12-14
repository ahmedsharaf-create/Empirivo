"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  BookOpenCheck,
  Building2,
  Coins,
  GraduationCap,
  ListChecks,
  Lock,
  Rocket,
  Settings,
  Sparkles,
  Target,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import { BUSINESSES } from "@/data/businesses";
import { dispatch } from "@/lib/game/store";
import { useI18n } from "@/lib/game/hooks";
import type { TranslationKey } from "@/lib/localization";
import { Button } from "@/components/ui/primitives";

interface Step {
  id: string;
  /** data-tour value of the element to highlight; none = centred card. */
  target?: string;
  icon: LucideIcon;
}

export const TOUR_STEPS: Step[] = [
  { id: "welcome", icon: Sparkles },
  { id: "coins", target: "hud-coins", icon: Coins },
  { id: "level", target: "hud-level", icon: Rocket },
  { id: "cafe", target: "building-coffee", icon: Building2 },
  { id: "manager", icon: BookOpenCheck },
  { id: "locked", target: "building-supermarket", icon: Lock },
  { id: "academy", target: "nav-academy", icon: GraduationCap },
  { id: "challenges", target: "nav-challenges", icon: Target },
  { id: "missions", target: "nav-missions", icon: ListChecks },
  { id: "rankings", target: "nav-rankings", icon: Trophy },
  { id: "settings", target: "hud-settings", icon: Settings },
  { id: "finish", icon: Rocket },
];

const PAD = 6; // space around the highlighted element
const GAP = 12; // space between highlight and card
const MARGIN = 12; // minimum distance from the screen edges

interface Box {
  top: number;
  left: number;
  width: number;
  height: number;
}

/** The first visible element for a tour target (desktop and mobile navs both exist in the DOM). */
function findTarget(id: string | undefined): HTMLElement | null {
  if (!id) return null;
  for (const el of document.querySelectorAll<HTMLElement>(`[data-tour="${id}"]`)) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) return el;
  }
  return null;
}

function sameBox(a: Box | null, b: Box | null) {
  if (!a || !b) return a === b;
  return Math.abs(a.top - b.top) < 0.5 && Math.abs(a.left - b.left) < 0.5 && Math.abs(a.width - b.width) < 0.5 && Math.abs(a.height - b.height) < 0.5;
}

/** SVG sub-path for a rounded rectangle (drawn as a hole with fill-rule evenodd). */
function holePath({ top: y, left: x, width: w, height: h }: Box, radius: number): string {
  const r = Math.min(radius, w / 2, h / 2);
  return `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
}

/** Where to put the card: under the highlight if it fits, else above, else at the bottom. */
function placeCard(box: Box | null, card: { w: number; h: number }, vw: number, vh: number) {
  if (!box) return { top: Math.max(MARGIN, (vh - card.h) / 2), left: Math.max(MARGIN, (vw - card.w) / 2) };
  const left = Math.min(Math.max(MARGIN, box.left + box.width / 2 - card.w / 2), Math.max(MARGIN, vw - card.w - MARGIN));
  const below = box.top + box.height + GAP;
  if (below + card.h <= vh - MARGIN) return { top: below, left };
  const above = box.top - GAP - card.h;
  if (above >= MARGIN) return { top: above, left };
  return { top: Math.max(MARGIN, vh - card.h - MARGIN), left };
}

/**
 * Guided tour for new players: dims the screen, highlights one part of the game at a time and
 * explains it. Shown once (state.tutorialDone), skippable, and replayable from Settings.
 */
export function Tour() {
  const { t, l, num } = useI18n();
  const [index, setIndex] = useState(0);
  const [box, setBox] = useState<Box | null>(null);
  const [card, setCard] = useState({ w: 340, h: 220 });
  const [view, setView] = useState({ w: 390, h: 800 });
  const cardRef = useRef<HTMLDivElement>(null);
  const primaryRef = useRef<HTMLButtonElement>(null);
  const step = TOUR_STEPS[index];
  const last = index === TOUR_STEPS.length - 1;

  const finish = useCallback((openCafe: boolean) => {
    dispatch({ type: "SET_TUTORIAL", done: true });
    if (openCafe) window.setTimeout(() => findTarget("building-coffee")?.click(), 50);
  }, []);

  // Bring the target into view when the step changes.
  useLayoutEffect(() => {
    const el = findTarget(step.target);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el?.scrollIntoView({ block: "center", inline: "center", behavior: reduce ? "auto" : "smooth" });
    primaryRef.current?.focus({ preventScroll: true });
  }, [step.target]);

  // Follow the target while it moves (smooth scroll, resizes, animations).
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      const el = findTarget(step.target);
      const r = el?.getBoundingClientRect();
      const next = r ? { top: r.top - PAD, left: r.left - PAD, width: r.width + PAD * 2, height: r.height + PAD * 2 } : null;
      setBox((prev) => (sameBox(prev, next) ? prev : next));
      setView((prev) => (prev.w === window.innerWidth && prev.h === window.innerHeight ? prev : { w: window.innerWidth, h: window.innerHeight }));
      const c = cardRef.current;
      if (c) setCard((prev) => (prev.w === c.offsetWidth && prev.h === c.offsetHeight ? prev : { w: c.offsetWidth, h: c.offsetHeight }));
      frame = window.requestAnimationFrame(measure);
    };
    measure();
    return () => window.cancelAnimationFrame(frame);
  }, [step.target]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [finish]);

  const pos = placeCard(box, card, view.w, view.h);
  const Icon = step.icon;
  const firstUpgrade = BUSINESSES.coffee.upgrades[0];

  return (
    <div className="fixed inset-0 z-[70]" data-testid="tour">
      {/* Dimmed screen with a rounded hole around the highlighted element. Blocks clicks on the game. */}
      <svg aria-hidden="true" className="fixed inset-0 size-full" width={view.w} height={view.h}>
        <path fill="rgba(11, 26, 33, 0.78)" fillRule="evenodd" d={`M0 0H${view.w}V${view.h}H0Z${box ? holePath(box, 16) : ""}`} />
      </svg>
      {box && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed rounded-2xl border-4 border-gold transition-all duration-300 motion-reduce:transition-none"
          style={{ top: box.top - 4, left: box.left - 4, width: box.width + 8, height: box.height + 8 }}
        />
      )}

      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
        aria-describedby="tour-body"
        className="fixed w-[min(92vw,360px)] animate-pop-in rounded-3xl bg-paper p-5 text-navy shadow-2xl transition-[top,left] duration-300 motion-reduce:transition-none"
        style={{ top: pos.top, left: pos.left }}
      >
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="grid size-10 place-items-center rounded-2xl bg-growth-light text-growth-dark">
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <span className="text-xs font-extrabold text-navy-soft" data-testid="tour-progress">
            {t("tour.progress", { n: num(index + 1), total: num(TOUR_STEPS.length) })}
          </span>
        </div>
        <h2 id="tour-title" className="text-xl font-extrabold leading-tight">
          {t(`tour.${step.id}.title` as TranslationKey)}
        </h2>
        <p id="tour-body" className="mt-1.5 font-medium leading-relaxed text-navy-soft">
          {t(`tour.${step.id}.body` as TranslationKey, { upgrade: l(firstUpgrade.name) })}
        </p>

        <div className="mt-3 flex gap-1" aria-hidden="true">
          {TOUR_STEPS.map((s, i) => (
            <span key={s.id} className={`h-1.5 flex-1 rounded-full ${i <= index ? "bg-growth-dark" : "bg-navy/10"}`} />
          ))}
        </div>

        <div className="mt-4 flex items-center gap-2">
          {!last && (
            <button
              type="button"
              onClick={() => finish(false)}
              className="min-h-11 rounded-xl px-2 text-sm font-bold text-navy-soft hover:bg-navy/5"
              data-testid="tour-skip"
            >
              {t("tour.skip")}
            </button>
          )}
          <span className="flex-1" />
          {index > 0 && (
            <Button variant="soft" onClick={() => setIndex(index - 1)} data-testid="tour-back">
              {t("tour.back")}
            </Button>
          )}
          <Button
            ref={primaryRef}
            onClick={() => (last ? finish(true) : setIndex(index + 1))}
            data-testid={last ? "tour-finish" : "tour-next"}
          >
            {last ? t("tour.finish") : index === 0 ? t("tour.start") : t("tour.next")}
          </Button>
        </div>
      </div>
    </div>
  );
}
