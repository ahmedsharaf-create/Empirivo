"use client";

import type { ReactNode } from "react";
import {
  AlertTriangle,
  Armchair,
  ArrowUpCircle,
  Gauge,
  Megaphone,
  Minus,
  Plus,
  Sparkles,
  TrendingDown,
  TrendingUp,
  UserMinus,
  UserPlus,
  UserRound,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { BUSINESSES } from "@/data/businesses";
import { dispatch } from "@/lib/game/store";
import { useGame, useI18n } from "@/lib/game/hooks";
import { metricsOf, nowOf } from "@/lib/game/selectors";
import { bestPrice, computeMetrics, hireCost, levelUpCost, upgradeCost } from "@/lib/simulation/business";
import type { BusinessId, UpgradeConfig } from "@/lib/game/types";
import type { TranslationKey } from "@/lib/localization";
import { Button, Card, InfoTip, Pill, ProgressBar } from "@/components/ui/primitives";
import { CoinIcon } from "@/components/ui/icons";
import { HistoryChart, PriceCurve } from "./charts";

const PER_MIN = 60;

function useBiz(id: BusinessId) {
  const { game } = useGame();
  const cfg = BUSINESSES[id];
  const b = game.businesses[id];
  const m = metricsOf(game, id);
  return { game, cfg, b, m };
}

function Stat({
  label,
  value,
  help,
  tone = "default",
  icon,
}: {
  label: string;
  value: ReactNode;
  help?: string;
  tone?: "default" | "good" | "bad" | "gold";
  icon?: ReactNode;
}) {
  const tones = {
    default: "bg-paper",
    good: "bg-growth-light",
    bad: "bg-coral-light",
    gold: "bg-gold-light",
  };
  return (
    <div className={`rounded-2xl p-3 ${tones[tone]}`}>
      <div className="flex items-center gap-1.5 text-xs font-bold text-navy-soft">
        {icon}
        <span className="min-w-0 flex-1 leading-tight">{label}</span>
        {help && <InfoTip text={help} />}
      </div>
      <div className="mt-1 text-xl font-extrabold tabular-nums leading-tight sm:text-2xl">{value}</div>
    </div>
  );
}

function CoinsLabel({ n, signed = false }: { n: number; signed?: boolean }) {
  const { coins } = useI18n();
  return (
    <span className="inline-flex items-center gap-1">
      <CoinIcon className="size-4" />
      {signed && n > 0 ? "+" : ""}
      {coins(n)}
    </span>
  );
}

/* ------------------------------ Overview ------------------------------ */

export function OverviewTab({ id }: { id: BusinessId }) {
  const { game, cfg, b, m } = useBiz(id);
  const { t, coins, num, pct, price } = useI18n();
  const atMax = b.level >= cfg.maxLevel;
  const lvlCost = levelUpCost(cfg, b.level);
  const statusTone = { healthy: "bg-growth-light", atCapacity: "bg-gold-light", idleCapacity: "bg-sky/60", losing: "bg-coral-light" }[m.status];

  return (
    <div className="flex flex-col gap-4">
      <div className={`rounded-2xl p-3.5 ${statusTone}`} data-testid="biz-status">
        <div className="flex items-center gap-2 font-extrabold">
          {m.status === "losing" ? <TrendingDown className="size-5 text-coral" /> : m.status === "atCapacity" ? <AlertTriangle className="size-5 text-gold-dark" /> : <TrendingUp className="size-5 text-growth-dark" />}
          {t(`status.${m.status}` as TranslationKey)}
        </div>
        <p className="mt-1 text-sm font-medium text-navy/80">{t(`statusHelp.${m.status}` as TranslationKey)}</p>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <Stat label={t("metric.revenue")} help={t("explain.revenue")} value={<CoinsLabel n={m.revenue * PER_MIN} />} />
        <Stat label={t("metric.expenses")} help={t("explain.expenses")} value={<CoinsLabel n={(m.cogs + m.operatingExpenses) * PER_MIN} />} />
        <Stat
          label={t("metric.profit")}
          help={t("explain.profit")}
          tone={m.profit >= 0 ? "good" : "bad"}
          value={<span data-testid="profit-per-min"><CoinsLabel n={m.profit * PER_MIN} signed /></span>}
        />
        <Stat label={t("metric.margin")} help={t("explain.margin")} value={pct(m.margin)} />
      </div>

      <Card className="p-4">
        <div className="mb-1 flex items-center justify-between gap-2 text-sm font-bold">
          <span className="flex items-center gap-1.5">
            <Users className="size-4" /> {t("metric.demand")} <InfoTip text={t("explain.demand")} />
          </span>
          <span className="tabular-nums">{t("metric.customersPerMin", { n: num(m.demand * PER_MIN) })}</span>
        </div>
        <div className="mb-3 mt-2 flex items-center justify-between gap-2 text-sm font-bold">
          <span className="flex items-center gap-1.5">
            <Gauge className="size-4" /> {t("metric.capacity")} <InfoTip text={t("explain.capacity")} />
          </span>
          <span className="tabular-nums">{t("metric.customersPerMin", { n: num(m.capacity * PER_MIN) })}</span>
        </div>
        <div className="flex items-center justify-between text-xs font-bold text-navy-soft">
          <span>{t("metric.served")}</span>
          <span>{pct(m.serviceLevel * 100)}</span>
        </div>
        <ProgressBar value={m.serviceLevel} className="mt-1" label={t("metric.served")} />
        <div className="mt-4 grid grid-cols-2 gap-2 text-sm font-bold">
          <div className="rounded-xl bg-navy/5 px-3 py-2">
            <div className="text-xs text-navy-soft">{t("metric.price")}</div>
            <CoinsLabel n={m.price} /> <span className="sr-only">{price(m.price)}</span>
          </div>
          <div className="rounded-xl bg-navy/5 px-3 py-2">
            <div className="text-xs text-navy-soft">{t("metric.employees")}</div>
            <span className="flex items-center gap-1">
              <UserRound className="size-4" /> {num(b.employees)}
            </span>
          </div>
        </div>
      </Card>

      <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="flex-1">
          <div className="flex items-center gap-2 font-extrabold">
            <ArrowUpCircle className="size-5 text-growth-dark" /> {t("dash.levelUp")}
            <Pill className="bg-navy text-cream">{t("dash.level", { level: num(b.level) })}</Pill>
          </div>
          <p className="text-sm font-medium text-navy-soft">{atMax ? t("dash.maxLevel") : t("dash.levelUpDesc")}</p>
        </div>
        {!atMax && (
          <Button
            variant="gold"
            onClick={() => dispatch({ type: "LEVEL_UP_BUSINESS", businessId: id })}
            aria-disabled={game.coins < lvlCost}
            className={game.coins < lvlCost ? "opacity-60" : ""}
            data-testid="level-up"
          >
            <CoinIcon className="size-5" /> {coins(lvlCost)}
          </Button>
        )}
      </Card>
    </div>
  );
}

/* ------------------------------ Upgrades ------------------------------ */

function upgradeIcon(up: UpgradeConfig): LucideIcon {
  const e = up.effect;
  if (e.capacity) return Gauge;
  if (e.employeeEfficiency) return Zap;
  if (e.priceTolerance) return Sparkles;
  if (e.fixedCost) return Armchair;
  if (e.unitCost) return TrendingDown;
  return Users;
}

export function UpgradesTab({ id }: { id: BusinessId }) {
  const { game, cfg, b } = useBiz(id);
  const { t, l, num, coins } = useI18n();
  return (
    <ul className="flex flex-col gap-3">
      {cfg.upgrades.map((up) => {
        const lvl = b.upgrades[up.id] ?? 0;
        const maxed = lvl >= up.maxLevel;
        const cost = upgradeCost(up, lvl);
        const afford = game.coins >= cost;
        const Icon = upgradeIcon(up);
        return (
          <li key={up.id}>
            <Card className="flex items-center gap-3 p-3.5">
              <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-growth-light text-growth-dark">
                <Icon className="size-6" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 font-extrabold leading-tight">
                  {l(up.name)}
                  <span className="text-xs font-bold text-navy-soft">{t("upg.level", { level: num(lvl), max: num(up.maxLevel) })}</span>
                </div>
                <p className="text-xs font-medium leading-snug text-navy-soft">{l(up.description)}</p>
                <ProgressBar value={lvl / up.maxLevel} className="mt-1.5 h-1.5" color="bg-gold" label={l(up.name)} />
              </div>
              <Button
                variant={afford && !maxed ? "primary" : "soft"}
                disabled={maxed}
                onClick={() => dispatch({ type: "BUY_UPGRADE", businessId: id, upgradeId: up.id })}
                className="shrink-0 px-3"
                aria-label={`${t("upg.buy")} ${l(up.name)}`}
                data-testid={`buy-${up.id}`}
              >
                {maxed ? (
                  t("upg.maxed")
                ) : (
                  <>
                    <CoinIcon className="size-4" />
                    {coins(cost)}
                  </>
                )}
              </Button>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}

/* ------------------------------ Team ------------------------------ */

export function TeamTab({ id }: { id: BusinessId }) {
  const { game, cfg, b, m } = useBiz(id);
  const { t, num, coins } = useI18n();
  const full = b.employees >= cfg.maxEmployees;
  const cost = hireCost(cfg, b.employees);
  const next = full ? null : metricsOf(game, id, { employees: b.employees + 1 });
  const delta = next ? (next.profit - m.profit) * PER_MIN : 0;
  const capPerEmp = next ? (next.capacity - m.capacity) * PER_MIN : 0;

  return (
    <div className="flex flex-col gap-4">
      <Card className="p-4">
        <div className="mb-3 flex items-center justify-between font-extrabold">
          <span>{t("team.size")}</span>
          <span className="tabular-nums" data-testid="employee-count">
            {num(b.employees)} / {num(cfg.maxEmployees)}
          </span>
        </div>
        <div className="flex flex-wrap gap-2" aria-hidden="true">
          <div className="grid size-11 place-items-center rounded-full bg-gold text-navy ring-2 ring-paper" title={t("team.owner")}>
            <UserRound className="size-5" />
          </div>
          {Array.from({ length: b.employees }, (_, i) => (
            <div key={i} className="grid size-11 animate-pop-in place-items-center rounded-full bg-growth text-navy ring-2 ring-paper">
              <UserRound className="size-5" />
            </div>
          ))}
          {Array.from({ length: Math.max(0, cfg.maxEmployees - b.employees) }, (_, i) => (
            <div key={`e${i}`} className="size-11 rounded-full border-2 border-dashed border-navy/15" />
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-2.5">
        <Stat label={t("team.hireCost")} value={<CoinsLabel n={cost} />} tone="gold" />
        <Stat label={t("team.salary")} value={t("metric.perMin", { n: coins(cfg.salary * PER_MIN) })} />
        <Stat label={t("metric.capacity")} value={t("metric.perMin", { n: num(m.capacity * PER_MIN) })} />
        <Stat
          label={t("team.impact")}
          tone={delta >= 0 ? "good" : "bad"}
          value={full ? "—" : t("metric.perMin", { n: `${delta >= 0 ? "+" : ""}${coins(delta)}` })}
        />
      </div>

      {!full && (
        <p className="text-sm font-semibold text-navy-soft">
          {t("team.perEmployee", { n: num(capPerEmp, 1) })} · {t("team.salaryEach", { n: coins(cfg.salary * PER_MIN) })}
        </p>
      )}
      <p className="rounded-2xl bg-navy/5 p-3 text-sm font-medium">{t("team.tip")}</p>

      <div className="grid grid-cols-[1fr_auto] gap-2">
        <Button
          variant={game.coins >= cost && !full ? "primary" : "soft"}
          disabled={full}
          onClick={() => dispatch({ type: "HIRE", businessId: id })}
          data-testid="hire"
        >
          <UserPlus className="size-5" />
          {full ? t("team.max") : `${t("team.hire")} · ${coins(cost)}`}
        </Button>
        <Button variant="soft" disabled={b.employees === 0} onClick={() => dispatch({ type: "FIRE", businessId: id })} aria-label={t("team.release")}>
          <UserMinus className="size-5" />
          <span className="hidden sm:inline">{t("team.release")}</span>
        </Button>
      </div>
    </div>
  );
}

/* ------------------------------ Pricing ------------------------------ */

export function PricingTab({ id }: { id: BusinessId }) {
  const { game, cfg, b, m } = useBiz(id);
  const { t, l, num, coins, price } = useI18n();
  const now = nowOf(game);
  const best = bestPrice(cfg, b, game.skills, now);
  const steps: number[] = [];
  for (let p = cfg.minPrice; p <= cfg.maxPrice + 1e-9; p += cfg.priceStep) steps.push(Math.round(p * 100) / 100);
  const curve = steps.map((p) => ({ price: p, profit: computeMetrics(cfg, b, game.skills, now, { price: p }).profit * PER_MIN }));
  const set = (p: number) => dispatch({ type: "SET_PRICE", businessId: id, price: p });
  const fill = ((b.price - cfg.minPrice) / (cfg.maxPrice - cfg.minPrice)) * 100;

  let tip: TranslationKey = "price.tipGood";
  if (m.profit < 0 || m.price < m.unitCost * 1.6) tip = "price.tipLow";
  else if (m.demand > m.capacity * 1.02) tip = "price.tipCapped";
  else if (m.price > m.referencePrice * 1.35) tip = "price.tipHigh";

  return (
    <div className="flex flex-col gap-4">
      <Card className="p-4">
        <div className="flex items-center justify-between gap-3">
          <Button variant="soft" className="size-12 rounded-full p-0" onClick={() => set(b.price - cfg.priceStep)} disabled={b.price <= cfg.minPrice} aria-label={t("price.decrease")}>
            <Minus className="size-5" />
          </Button>
          <div className="text-center">
            <div className="text-xs font-bold text-navy-soft">{t("price.current")}</div>
            <div className="flex items-center justify-center gap-1.5 text-4xl font-extrabold tabular-nums" data-testid="price">
              <CoinIcon className="size-7" />
              {price(b.price)}
            </div>
          </div>
          <Button variant="soft" className="size-12 rounded-full p-0" onClick={() => set(b.price + cfg.priceStep)} disabled={b.price >= cfg.maxPrice} aria-label={t("price.increase")}>
            <Plus className="size-5" />
          </Button>
        </div>
        <input
          type="range"
          className="game-range mt-5 w-full"
          min={cfg.minPrice}
          max={cfg.maxPrice}
          step={cfg.priceStep}
          value={b.price}
          onChange={(e) => set(Number(e.target.value))}
          aria-label={t("metric.price")}
          style={{ "--fill": `${fill}%` } as React.CSSProperties}
        />
        <div className="mt-1 flex justify-between text-xs font-bold text-navy-soft">
          <span>{price(cfg.minPrice)}</span>
          <span>{price(cfg.maxPrice)}</span>
        </div>
        <p className="mt-2 text-xs font-semibold text-navy-soft">{t("price.unitCost", { product: l(cfg.product), cost: price(m.unitCost) })}</p>
      </Card>

      <div className="grid grid-cols-3 gap-2">
        <Stat label={t("price.estDemand")} value={<span className="text-lg">{num(m.demand * PER_MIN)}</span>} />
        <Stat label={t("price.estRevenue")} value={<span className="text-lg">{coins(m.revenue * PER_MIN)}</span>} />
        <Stat label={t("price.estProfit")} tone={m.profit >= 0 ? "good" : "bad"} value={<span className="text-lg">{coins(m.profit * PER_MIN)}</span>} />
      </div>

      <p className="rounded-2xl bg-navy/5 p-3 text-sm font-semibold">{t(tip)}</p>

      <Card className="p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-extrabold">{t("price.chart")}</h4>
          <Button variant="primary" className="min-h-9 px-3 text-sm" onClick={() => set(best)} disabled={best === b.price}>
            {t("price.useBest")}
          </Button>
        </div>
        <PriceCurve data={curve} current={b.price} best={best} />
        <p className="mt-2 text-xs font-bold text-growth-dark">{t("price.best", { price: price(best) })}</p>
      </Card>
    </div>
  );
}

/* ------------------------------ Marketing ------------------------------ */

export function MarketingTab({ id }: { id: BusinessId }) {
  const { game, cfg, b, m } = useBiz(id);
  const { t, l, coins, pct, duration } = useI18n();
  const now = nowOf(game);
  const active = b.campaign && now < b.campaign.endsAt ? b.campaign : null;
  const activeCfg = active ? cfg.campaigns.find((c) => c.id === active.campaignId) : null;
  const base = metricsOf(game, id, { marketingBoost: 0 });
  const atCapacity = base.demand >= base.capacity;
  const last = b.lastCampaignResult;

  return (
    <div className="flex flex-col gap-4">
      {active && activeCfg && (
        <Card className="border-growth bg-growth-light/60 p-4">
          <div className="flex items-center gap-2 font-extrabold">
            <Megaphone className="size-5 animate-bob" /> {t("mk.active")}: {l(activeCfg.name)}
          </div>
          <ProgressBar
            value={(now - active.startedAt) / (active.endsAt - active.startedAt)}
            className="mt-3"
            color="bg-growth-dark"
            label={t("mk.active")}
          />
          <div className="mt-2 flex justify-between text-sm font-bold">
            <span>{t("mk.remaining", { time: duration((active.endsAt - now) / 1000) })}</span>
            <span>
              {t("mk.extraSoFar")}: <CoinsLabel n={active.extraProfit} /> / {coins(active.cost)}
            </span>
          </div>
        </Card>
      )}

      {atCapacity && (
        <p className="flex gap-2 rounded-2xl bg-gold-light p-3 text-sm font-semibold">
          <AlertTriangle className="size-5 shrink-0 text-gold-dark" /> {t("mk.warnCapacity")}
        </p>
      )}

      <ul className="flex flex-col gap-3">
        {cfg.campaigns.map((c) => {
          const boosted = metricsOf(game, id, { marketingBoost: c.demandBoost });
          const expected = (boosted.profit - base.profit) * c.durationSec;
          const worth = expected > c.cost;
          return (
            <li key={c.id}>
              <Card className="flex flex-wrap items-center gap-3 p-3.5">
                <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gold-light text-gold-dark">
                  <Megaphone className="size-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-extrabold">{l(c.name)}</div>
                  <div className="text-xs font-bold text-navy-soft">
                    {t("mk.boost", { n: Math.round(c.demandBoost * 100) })} · {t("mk.duration", { time: duration(c.durationSec) })}
                  </div>
                  <div className={`text-xs font-bold ${worth ? "text-growth-dark" : "text-coral"}`}>
                    {t("mk.expected")}: {coins(expected)}
                  </div>
                </div>
                <Button
                  variant={game.coins >= c.cost && !active ? "gold" : "soft"}
                  disabled={!!active}
                  onClick={() => dispatch({ type: "LAUNCH_CAMPAIGN", businessId: id, campaignId: c.id, now: Date.now() })}
                  data-testid={`campaign-${c.id}`}
                >
                  {t("mk.launch")} · <CoinsLabel n={c.cost} />
                </Button>
              </Card>
            </li>
          );
        })}
      </ul>

      {last && (
        <div className={`rounded-2xl p-3 text-sm font-semibold ${last.success ? "bg-growth-light" : "bg-coral-light"}`} data-testid="campaign-result">
          <div className="font-extrabold">{t("mk.lastResult")}: {l(cfg.campaigns.find((c) => c.id === last.campaignId)?.name ?? { en: "", ar: "" })}</div>
          {t(last.success ? "mk.success" : "mk.failed", { extra: coins(last.extraProfit), cost: coins(last.cost) })}
        </div>
      )}
      <p className="text-xs font-semibold text-navy-soft">{t("mk.tip")}</p>
      {m.marketingBoost > 0 && <span className="sr-only">{pct(m.marketingBoost * 100)}</span>}
    </div>
  );
}

/* ------------------------------ Report ------------------------------ */

export function ReportTab({ id }: { id: BusinessId }) {
  const { b, m } = useBiz(id);
  const { t, coins, num, pct } = useI18n();
  const rows: { key: TranslationKey; value: number; help?: TranslationKey; strong?: boolean; negative?: boolean }[] = [
    { key: "rep.revenue", value: m.revenue * PER_MIN, help: "rep.help.revenue", strong: true },
    { key: "rep.cogs", value: -m.cogs * PER_MIN, help: "rep.help.cogs", negative: true },
    { key: "rep.gross", value: m.grossProfit * PER_MIN, help: "rep.help.gross", strong: true },
    { key: "rep.fixed", value: -m.fixedCost * PER_MIN, negative: true },
    { key: "rep.salaries", value: -m.salaries * PER_MIN, negative: true },
    { key: "rep.opex", value: -m.operatingExpenses * PER_MIN, help: "rep.help.opex", negative: true },
    { key: "rep.operating", value: m.profit * PER_MIN, help: "rep.help.operating", strong: true },
  ];

  return (
    <div className="flex flex-col gap-4">
      <Card className="overflow-hidden">
        <h4 className="border-b border-navy/10 px-4 py-3 font-extrabold">{t("rep.title")}</h4>
        <table className="w-full text-sm">
          <tbody>
            <tr className="border-b border-navy/5">
              <th scope="row" className="px-4 py-2 text-start font-semibold text-navy-soft">{t("rep.unitsSold")}</th>
              <td className="px-4 py-2 text-end font-bold tabular-nums">{num(m.unitsSold * PER_MIN, 1)}</td>
            </tr>
            {rows.map((r) => (
              <tr key={r.key} className={`border-b border-navy/5 ${r.strong ? "bg-navy/[0.03]" : ""}`}>
                <th scope="row" className={`px-4 py-2 text-start ${r.strong ? "font-extrabold" : "font-semibold text-navy-soft"}`}>
                  <span className="inline-flex items-center gap-1.5">
                    {t(r.key)} {r.help && <InfoTip text={t(r.help)} />}
                  </span>
                </th>
                <td className={`px-4 py-2 text-end tabular-nums ${r.strong ? "font-extrabold" : "font-bold"} ${r.value < 0 && !r.negative ? "text-coral" : ""}`}>
                  {coins(r.value)}
                </td>
              </tr>
            ))}
            <tr className="border-b border-navy/5">
              <th scope="row" className="px-4 py-2 text-start font-semibold text-navy-soft">{t("rep.margin")}</th>
              <td className="px-4 py-2 text-end font-bold tabular-nums">{pct(m.margin, 1)}</td>
            </tr>
            <tr>
              <th scope="row" className="px-4 py-2 text-start font-semibold text-navy-soft">
                <span className="inline-flex items-center gap-1.5">
                  {t("rep.breakEven")} <InfoTip text={t("rep.help.breakEven")} />
                </span>
              </th>
              <td className="px-4 py-2 text-end font-bold tabular-nums">
                {m.breakEvenUnits === null ? t("rep.breakEvenNone") : t("rep.breakEvenValue", { n: num(m.breakEvenUnits * PER_MIN, 1) })}
              </td>
            </tr>
          </tbody>
        </table>
      </Card>

      <Card className="p-4">
        <h4 className="mb-2 font-extrabold">{t("rep.chart")}</h4>
        <HistoryChart points={b.history} />
      </Card>

      <div className="grid grid-cols-2 gap-2.5">
        <Stat label={t("rep.lifetimeRevenue")} value={<CoinsLabel n={b.totalRevenue} />} />
        <Stat label={t("rep.lifetimeProfit")} tone={b.totalProfit >= 0 ? "good" : "bad"} value={<CoinsLabel n={b.totalProfit} />} />
      </div>
    </div>
  );
}
