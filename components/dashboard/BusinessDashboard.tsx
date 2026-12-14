"use client";

import { useState } from "react";
import { BarChart3, Gauge, LayoutDashboard, Megaphone, Pencil, Tag, Users, Lock, Sparkles, type LucideIcon } from "lucide-react";
import { BUSINESSES } from "@/data/businesses";
import { dispatch } from "@/lib/game/store";
import { useGame, useI18n } from "@/lib/game/hooks";
import { isRequirementMet } from "@/lib/game/reducer";
import { cleanName, isValidName, NAME_MAX, NAME_MIN } from "@/lib/game/names";
import type { BusinessId } from "@/lib/game/types";
import type { TranslationKey } from "@/lib/localization";
import { Button, Modal, Pill, ProgressBar } from "@/components/ui/primitives";
import { CoinIcon } from "@/components/ui/icons";
import { MarketingTab, OverviewTab, PricingTab, ReportTab, TeamTab, UpgradesTab } from "./Tabs";

type TabId = "overview" | "upgrades" | "team" | "pricing" | "marketing" | "report";

const TABS: { id: TabId; key: TranslationKey; icon: LucideIcon }[] = [
  { id: "overview", key: "dash.overview", icon: LayoutDashboard },
  { id: "upgrades", key: "dash.upgrades", icon: Gauge },
  { id: "team", key: "dash.team", icon: Users },
  { id: "pricing", key: "dash.pricing", icon: Tag },
  { id: "marketing", key: "dash.marketing", icon: Megaphone },
  { id: "report", key: "dash.report", icon: BarChart3 },
];

function LockedPreview({ id }: { id: BusinessId }) {
  const { game } = useGame();
  const { t, num, coins, price, bname } = useI18n();
  const cfg = BUSINESSES[id];
  const req = cfg.unlock!;
  const ready = isRequirementMet(game, id);
  const current = req.type === "playerLevel" ? game.level : game.businesses[req.businessId ?? "coffee"].level;
  const reqText =
    req.type === "playerLevel"
      ? t("city.reqPlayer", { level: num(req.level) })
      : t("city.reqBusiness", { business: bname(req.businessId ?? "coffee"), level: num(req.level) });

  return (
    <div className="flex flex-col gap-4">
      <div className={`rounded-3xl p-5 text-center ${ready ? "bg-gold-light" : "bg-navy text-cream"}`}>
        {ready ? <Sparkles className="mx-auto size-10 text-gold-dark" /> : <Lock className="mx-auto size-10 text-gold" />}
        <p className="mt-2 text-lg font-extrabold">{ready ? t("city.ready") : t("city.locked")}</p>
        <p className="font-semibold opacity-85">{reqText}</p>
        <div className="mx-auto mt-3 max-w-xs">
          <div className="mb-1 flex justify-between text-xs font-bold opacity-80">
            <span>{t("city.reqProgress")}</span>
            <span>
              {num(Math.min(current, req.level))}/{num(req.level)}
            </span>
          </div>
          <ProgressBar value={current / req.level} color="bg-gold" label={t("city.reqProgress")} />
        </div>
      </div>
      <div className="rounded-2xl bg-paper p-4">
        <h4 className="font-extrabold">{t("city.preview")}</h4>
        <p className="mt-1 text-sm font-medium text-navy-soft">{t("city.previewBody")}</p>
        <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
          <div className="rounded-xl bg-navy/5 p-2.5">
            <dt className="text-xs font-bold text-navy-soft">{t("metric.price")}</dt>
            <dd className="font-extrabold">{price(cfg.defaultPrice)}</dd>
          </div>
          <div className="rounded-xl bg-navy/5 p-2.5">
            <dt className="text-xs font-bold text-navy-soft">{t("metric.demand")}</dt>
            <dd className="font-extrabold">{t("metric.customersPerHour", { n: num(cfg.baseDemand) })}</dd>
          </div>
        </dl>
      </div>
      <Button
        variant={ready && game.coins >= cfg.openCost ? "gold" : "soft"}
        className="w-full text-lg"
        disabled={!ready}
        onClick={() => dispatch({ type: "OPEN_BUSINESS", businessId: id })}
        data-testid={`open-${id}`}
      >
        <CoinIcon className="size-6" /> {t("city.openFor", { cost: coins(cfg.openCost) })}
      </Button>
    </div>
  );
}

function RenameForm({ id, onDone }: { id: BusinessId; onDone: () => void }) {
  const { game } = useGame();
  const { t, l } = useI18n();
  const [value, setValue] = useState(game.businesses[id].customName);
  const clean = cleanName(value);
  const valid = clean === "" || isValidName(clean);

  const save = (name: string) => {
    dispatch({ type: "RENAME_BUSINESS", businessId: id, name });
    onDone();
  };

  return (
    <form
      className="mb-4 flex flex-col gap-2 rounded-2xl bg-gold-light p-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) save(clean);
      }}
    >
      <label htmlFor="biz-name" className="text-sm font-extrabold">
        {t("name.businessLabel")}
      </label>
      <input
        id="biz-name"
        value={value}
        maxLength={NAME_MAX + 10}
        autoFocus
        dir="auto"
        placeholder={l(BUSINESSES[id].name)}
        onChange={(e) => setValue(e.target.value)}
        className="min-h-11 rounded-xl border-2 border-navy/15 bg-paper px-3 font-bold outline-none focus:border-navy"
        data-testid="business-name-input"
      />
      <p className={`text-xs font-semibold ${valid ? "text-navy-soft" : "text-coral"}`}>{t("name.rules", { min: NAME_MIN, max: NAME_MAX })}</p>
      <div className="flex gap-2">
        <Button type="submit" className="flex-1" disabled={!valid} data-testid="save-business-name">
          {t("name.save")}
        </Button>
        {game.businesses[id].customName && (
          <Button type="button" variant="soft" onClick={() => save("")}>
            {t("name.useDefault")}
          </Button>
        )}
      </div>
    </form>
  );
}

/** Business management drawer (bottom sheet on phones, side drawer on desktop). */
export function BusinessDashboard({ id, onClose }: { id: BusinessId | null; onClose: () => void }) {
  const { game } = useGame();
  const { t, l, num, bname } = useI18n();
  const [tab, setTab] = useState<TabId>("overview");
  const [renaming, setRenaming] = useState(false);
  const b = id ? game.businesses[id] : null;

  const select = (next: TabId) => {
    setTab(next);
    if (next === "report") dispatch({ type: "VIEW_REPORT" });
  };

  const title = id ? (
    <span className="flex flex-wrap items-center gap-2">
      <span className="min-w-0 break-words">{bname(id)}</span>
      {b?.unlocked && (
        <button
          type="button"
          onClick={() => setRenaming((r) => !r)}
          className="grid size-9 place-items-center rounded-full bg-navy/5 text-navy-soft hover:bg-navy/10"
          aria-label={t("name.renameBusiness")}
          title={t("name.renameBusiness")}
          data-testid="rename-business"
        >
          <Pencil className="size-4" />
        </button>
      )}
      {b?.customName && <span className="w-full text-sm font-semibold text-navy-soft">{l(BUSINESSES[id].name)}</span>}
      {b?.unlocked && <Pill className="bg-growth text-navy">{t("dash.level", { level: num(b.level) })}</Pill>}
    </span>
  ) : null;

  return (
    <Modal
      open={!!id}
      onClose={() => {
        setTab("overview");
        setRenaming(false);
        onClose();
      }}
      title={title}
      variant="drawer"
      closeLabel={t("dash.close")}
    >
      {id && b && !b.unlocked && <LockedPreview id={id} />}
      {id && b?.unlocked && renaming && <RenameForm key={id} id={id} onDone={() => setRenaming(false)} />}
      {id && b?.unlocked && (
        <div>
          <div role="tablist" aria-label={t("dash.tabs")} className="no-scrollbar -mx-1 mb-4 flex gap-1.5 overflow-x-auto px-1 pb-1">
            {TABS.map(({ id: tid, key, icon: Icon }) => (
              <button
                key={tid}
                type="button"
                role="tab"
                id={`tab-${tid}`}
                aria-selected={tab === tid}
                aria-controls={`panel-${tid}`}
                onClick={() => select(tid)}
                data-testid={`tab-${tid}`}
                className={`flex min-h-11 shrink-0 items-center gap-1.5 rounded-2xl px-3.5 text-sm font-bold transition focus-visible:outline-3 focus-visible:outline-navy ${
                  tab === tid ? "bg-navy text-cream shadow-card" : "bg-paper text-navy hover:bg-navy/5"
                }`}
              >
                <Icon className="size-4" aria-hidden="true" />
                {t(key)}
              </button>
            ))}
          </div>
          <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
            {tab === "overview" && <OverviewTab id={id} />}
            {tab === "upgrades" && <UpgradesTab id={id} />}
            {tab === "team" && <TeamTab id={id} />}
            {tab === "pricing" && <PricingTab id={id} />}
            {tab === "marketing" && <MarketingTab id={id} />}
            {tab === "report" && <ReportTab id={id} />}
          </div>
        </div>
      )}
    </Modal>
  );
}
