"use client";

import { Settings } from "lucide-react";
import { useGame, useI18n } from "@/lib/game/hooks";
import { empireIncome } from "@/lib/game/selectors";
import { xpToNext } from "@/lib/progression/levels";
import { CoinIcon, GemIcon, BrandMark } from "@/components/ui/icons";

/** Top bar: coins (with live income), gems, player level and XP. */
export function Hud({ onSettings }: { onSettings: () => void }) {
  const { game } = useGame();
  const { t, coins, num } = useI18n();
  const income = empireIncome(game);
  const next = xpToNext(game.level);
  const xpPct = Math.min(100, (game.xp / next) * 100);

  return (
    <header className="sticky top-0 z-30 px-3 pt-[max(0.5rem,env(safe-area-inset-top))] sm:px-5 lg:px-8">
      <div className="flex items-center gap-2 rounded-[1.6rem] border border-navy/10 bg-paper/90 p-1.5 shadow-card backdrop-blur sm:gap-3 sm:p-2">
        <div className="flex items-center gap-2 lg:hidden">
          <BrandMark className="size-9 shrink-0" />
        </div>

        {/* Player level + XP */}
        <div className="flex min-w-0 items-center gap-2" data-tour="hud-level" title={t("hud.xp", { xp: num(game.xp), next: num(next) })}>
          <div
            className="relative grid size-11 shrink-0 place-items-center rounded-full"
            style={{ background: `conic-gradient(var(--color-violet) ${xpPct}%, rgb(21 43 53 / 0.1) 0)` }}
          >
            <span className="grid size-8 place-items-center rounded-full bg-paper text-sm font-extrabold">{num(game.level)}</span>
          </div>
          <div className="hidden min-w-0 sm:block">
            <div className="text-xs font-bold uppercase tracking-wide text-navy-soft">{t("hud.level", { level: num(game.level) })}</div>
            <div className="truncate text-xs font-semibold text-violet">{t("hud.xp", { xp: num(game.xp), next: num(next) })}</div>
          </div>
        </div>

        <div className="ms-auto flex items-center gap-1.5 sm:gap-2">
          {/* Coins */}
          <div
            className="flex items-center gap-1.5 rounded-full bg-gold-light py-1 pe-3 ps-1.5"
            data-tour="hud-coins"
            aria-label={`${t("hud.coins")}: ${coins(game.coins)}`}
          >
            <CoinIcon className="size-7" />
            <div className="leading-none">
              <div className="text-base font-extrabold tabular-nums sm:text-lg" data-testid="coins">{coins(game.coins)}</div>
              <div className={`text-[11px] font-bold tabular-nums ${income >= 0 ? "text-growth-dark" : "text-coral"}`}>
                {income >= 0 ? "+" : ""}
                {t("hud.perHour", { n: coins(income) })}
              </div>
            </div>
          </div>
          {/* Gems */}
          <div className="flex items-center gap-1 rounded-full bg-growth-light py-1.5 pe-3 ps-1.5" aria-label={`${t("hud.gems")}: ${num(game.gems)}`}>
            <GemIcon className="size-6" />
            <span className="text-base font-extrabold tabular-nums">{num(game.gems)}</span>
          </div>
          <button
            type="button"
            onClick={onSettings}
            data-tour="hud-settings"
            className="grid size-11 place-items-center rounded-full bg-navy text-cream transition hover:bg-navy-light focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-navy"
            aria-label={t("hud.settings")}
          >
            <Settings className="size-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
