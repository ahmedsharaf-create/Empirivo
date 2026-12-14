"use client";

import { useState } from "react";
import { ChevronRight, Lock, Sparkles, TrendingUp } from "lucide-react";
import { BUSINESSES, BUSINESS_IDS } from "@/data/businesses";
import { useGame, useI18n, withGame } from "@/lib/game/hooks";
import { isRequirementMet } from "@/lib/game/reducer";
import { empireIncome, metricsOf } from "@/lib/game/selectors";
import type { BusinessId } from "@/lib/game/types";
import type { TranslationKey } from "@/lib/localization";
import { CityMap } from "@/components/city/CityMap";
import { BusinessDashboard } from "@/components/dashboard/BusinessDashboard";
import { Card } from "@/components/ui/primitives";
import { CoinIcon } from "@/components/ui/icons";

function BusinessCard({ id, onOpen }: { id: BusinessId; onOpen: () => void }) {
  const { game } = useGame();
  const { t, l, coins, num } = useI18n();
  const cfg = BUSINESSES[id];
  const b = game.businesses[id];
  const ready = !b.unlocked && isRequirementMet(game, id);
  const m = b.unlocked ? metricsOf(game, id) : null;
  const req = cfg.unlock;

  return (
    <button
      type="button"
      onClick={onOpen}
      className="group flex w-full items-center gap-3 rounded-3xl border border-navy/8 bg-paper p-3 text-start shadow-card transition hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-navy"
    >
      <div
        className={`grid size-12 shrink-0 place-items-center rounded-2xl ${
          b.unlocked ? "bg-growth-light text-growth-dark" : ready ? "bg-gold-light text-gold-dark" : "bg-navy/10 text-navy-soft"
        }`}
      >
        {b.unlocked ? <TrendingUp className="size-6" /> : ready ? <Sparkles className="size-6" /> : <Lock className="size-5" />}
      </div>
      <div className="min-w-0 flex-1">
        <div className="font-extrabold leading-tight">{l(cfg.name)}</div>
        {m ? (
          <div className="text-xs font-bold text-navy-soft">
            {t("dash.level", { level: num(b.level) })} · {t(`status.${m.status}` as TranslationKey)}
          </div>
        ) : (
          <div className="text-xs font-bold text-navy-soft">
            {ready
              ? t("city.openFor", { cost: coins(cfg.openCost) })
              : req?.type === "playerLevel"
                ? t("city.reqPlayer", { level: num(req.level) })
                : t("city.reqBusiness", { business: l(BUSINESSES[req?.businessId ?? "coffee"].name), level: num(req?.level ?? 0) })}
          </div>
        )}
      </div>
      {m && (
        <div className={`text-end text-sm font-extrabold tabular-nums ${m.profit >= 0 ? "text-growth-dark" : "text-coral"}`}>
          {t("metric.perMin", { n: coins(m.profit * 60) })}
        </div>
      )}
      <ChevronRight className="size-5 shrink-0 text-navy-soft transition group-hover:translate-x-0.5 rtl:rotate-180" />
    </button>
  );
}

function EmpireScreenInner() {
  const { game } = useGame();
  const { t, coins } = useI18n();
  const [open, setOpen] = useState<BusinessId | null>(null);
  const income = empireIncome(game);

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-6">
      <section aria-labelledby="city-title" className="min-w-0">
        <div className="mb-2 flex items-end justify-between gap-2 px-1">
          <div>
            <h1 id="city-title" className="text-2xl font-extrabold leading-tight sm:text-3xl">
              {t("city.title")}
            </h1>
            <p className="text-sm font-semibold text-navy-soft">{t("city.hint")}</p>
          </div>
        </div>
        <CityMap onSelect={setOpen} />
      </section>

      <aside className="flex flex-col gap-3">
        <Card className="flex items-center gap-3 bg-navy p-4 text-cream">
          <CoinIcon className="size-11 animate-bob" />
          <div>
            <div className="text-xs font-bold uppercase tracking-wide text-growth">{t("city.income")}</div>
            <div className="text-2xl font-extrabold tabular-nums">{t("metric.perMin", { n: coins(income * 60) })}</div>
          </div>
        </Card>
        <h2 className="mt-1 px-1 text-lg font-extrabold">{t("city.businesses")}</h2>
        {BUSINESS_IDS.map((id) => (
          <BusinessCard key={id} id={id} onOpen={() => setOpen(id)} />
        ))}
      </aside>

      <BusinessDashboard id={open} onClose={() => setOpen(null)} />
    </div>
  );
}

export const EmpireScreen = withGame(EmpireScreenInner);
