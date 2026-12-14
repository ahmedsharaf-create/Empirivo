"use client";

import type { ReactNode } from "react";
import { Lock, Sparkles } from "lucide-react";
import { BUSINESSES } from "@/data/businesses";
import { useGame, useI18n } from "@/lib/game/hooks";
import { isRequirementMet } from "@/lib/game/reducer";
import { metricsOf } from "@/lib/game/selectors";
import type { BusinessId } from "@/lib/game/types";
import { Bench, Car, CoffeeShopArt, Fountain, Lamp, RestaurantArt, SupermarketArt, Tree } from "./Art";
import { box, flat, isoPercent, poly, VIEW } from "./iso";

/** Where each building's label floats (grid x, grid y, height). */
const LABEL_AT: Record<BusinessId, [number, number, number]> = {
  coffee: [7.7, 7.7, 82],
  supermarket: [7.85, 2.3, 56],
  restaurant: [2.3, 7.75, 76],
};

const ART: Record<BusinessId, () => ReactNode> = {
  coffee: CoffeeShopArt,
  supermarket: SupermarketArt,
  restaurant: RestaurantArt,
};

function Ground() {
  const island = box(0, 0, 10, 10, 16, -16);
  return (
    <g>
      <polygon points={island.left} fill="#8b6447" />
      <polygon points={island.right} fill="#74513a" />
      <polygon points={box(0, 0, 10, 10, 4, -4).left} fill="#5fbf7f" />
      <polygon points={box(0, 0, 10, 10, 4, -4).right} fill="#4ea86c" />
      <polygon points={island.top} fill="#a9e3a4" />
      {/* Subtle tile grid */}
      <g stroke="#ffffff" strokeOpacity={0.28} strokeWidth={1}>
        {Array.from({ length: 9 }, (_, i) => (
          <g key={i}>
            <polyline points={poly([[i + 1, 0], [i + 1, 10]])} fill="none" />
            <polyline points={poly([[0, i + 1], [10, i + 1]])} fill="none" />
          </g>
        ))}
      </g>
      {/* Plaza around the fountain */}
      <polygon points={flat(1.0, 1.0, 2.6, 2.6)} fill="#ebe5d4" />
      {/* Sidewalks then roads */}
      <polygon points={flat(0, 4.15, 10, 1.7)} fill="#e8e2d1" />
      <polygon points={flat(4.15, 0, 1.7, 10)} fill="#e8e2d1" />
      <polygon points={flat(0, 4.4, 10, 1.2)} fill="#56656d" />
      <polygon points={flat(4.4, 0, 1.2, 10)} fill="#56656d" />
      <polygon points={flat(4.4, 4.4, 1.2, 1.2)} fill="#4d5b62" />
      <g stroke="#f2f0e8" strokeWidth={1.6} strokeDasharray="7 7" opacity={0.85}>
        <polyline points={poly([[0, 5], [4.3, 5]])} fill="none" />
        <polyline points={poly([[5.7, 5], [10, 5]])} fill="none" />
        <polyline points={poly([[5, 0], [5, 4.3]])} fill="none" />
        <polyline points={poly([[5, 5.7], [5, 10]])} fill="none" />
      </g>
      {/* Building lots */}
      <polygon points={flat(5.9, 5.9, 3.7, 3.9)} fill="#c9ecc0" />
      <polygon points={flat(5.8, 0.5, 4, 3.5)} fill="#c9ecc0" />
      <polygon points={flat(0.5, 5.8, 3.6, 3.9)} fill="#c9ecc0" />
    </g>
  );
}

function Clouds() {
  return (
    <g fill="#ffffff" opacity={0.9}>
      <g className="animate-bob" style={{ animationDuration: "7s" }}>
        <ellipse cx={-210} cy={10} rx={30} ry={11} />
        <ellipse cx={-188} cy={4} rx={20} ry={10} />
      </g>
      <g className="animate-bob" style={{ animationDuration: "9s" }}>
        <ellipse cx={200} cy={-5} rx={34} ry={12} />
        <ellipse cx={224} cy={-12} rx={20} ry={10} />
      </g>
    </g>
  );
}

function BuildingGroup({ id, onSelect }: { id: BusinessId; onSelect: (id: BusinessId) => void }) {
  const { game } = useGame();
  const b = game.businesses[id];
  const Art = ART[id];
  const ready = !b.unlocked && isRequirementMet(game, id);
  return (
    <g
      onClick={() => onSelect(id)}
      className="cursor-pointer transition-transform duration-200 hover:-translate-y-1"
      filter={b.unlocked ? undefined : "url(#locked)"}
      opacity={b.unlocked ? 1 : ready ? 0.95 : 0.8}
      aria-hidden="true"
    >
      <Art />
    </g>
  );
}

function BuildingLabel({ id, onSelect }: { id: BusinessId; onSelect: (id: BusinessId) => void }) {
  const { game, tick } = useGame();
  const { t, l, coins, num } = useI18n();
  const cfg = BUSINESSES[id];
  const b = game.businesses[id];
  const [gx, gy, gz] = LABEL_AT[id];
  const pos = isoPercent(gx, gy, gz);
  const ready = !b.unlocked && isRequirementMet(game, id);
  const perHour = b.unlocked ? metricsOf(game, id).profit : 0;

  return (
    <div className="absolute -translate-x-1/2 -translate-y-full" style={{ left: `${pos.left}%`, top: `${pos.top}%` }}>
      {b.unlocked && perHour > 0 && (
        <span
          key={Math.floor(tick / 4)}
          className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 animate-float-up whitespace-nowrap rounded-full bg-gold px-2 text-[11px] font-black text-navy shadow"
          aria-hidden="true"
        >
          +{t("hud.perHour", { n: coins(perHour) })}
        </span>
      )}
      <button
        type="button"
        onClick={() => onSelect(id)}
        data-testid={`building-${id}`}
        className={`flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-extrabold shadow-[0_3px_0_rgb(21_43_53/0.25)] transition hover:scale-105 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-navy sm:text-sm ${
          b.unlocked ? "bg-paper text-navy" : ready ? "animate-bob bg-gold text-navy" : "bg-navy text-cream"
        }`}
      >
        {!b.unlocked && (ready ? <Sparkles className="size-4" /> : <Lock className="size-3.5" />)}
        <span>{l(cfg.name)}</span>
        {b.unlocked ? (
          <span className="rounded-full bg-growth px-1.5 text-[11px] text-navy">{t("hud.level", { level: num(b.level) })}</span>
        ) : (
          <span className="hidden text-[11px] opacity-80 sm:inline">{ready ? t("city.ready") : t("city.locked")}</span>
        )}
      </button>
    </div>
  );
}

/** The interactive isometric city: tap/click a building to manage it. */
export function CityMap({ onSelect }: { onSelect: (id: BusinessId) => void }) {
  const { t, lang } = useI18n();
  return (
    <div
      className="relative overflow-hidden rounded-[2rem] border border-navy/10 bg-gradient-to-b from-[#cfeef7] via-[#e6f6f2] to-[#f2f0e8] shadow-card"
      dir="ltr"
    >
      <svg
        viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`}
        className="block h-auto w-full select-none"
        role="img"
        aria-label={t("city.title")}
      >
        <defs>
          <filter id="locked">
            <feColorMatrix type="saturate" values="0.12" />
          </filter>
        </defs>
        <Clouds />
        <Ground />
        {/* Back quadrant: park */}
        <Fountain x={2.3} y={2.3} />
        <Tree x={0.5} y={0.6} kind="pine" />
        <Tree x={1.6} y={0.4} />
        <Tree x={3.5} y={0.6} kind="pine" scale={0.9} />
        <Tree x={0.4} y={2.2} />
        <Tree x={0.6} y={3.6} kind="pine" />
        <Bench x={3.2} y={3.7} />
        <Tree x={3.8} y={3.0} scale={0.8} />
        <Lamp x={4.1} y={4.1} />
        {/* Left & right quadrants */}
        <Tree x={0.3} y={5.4} scale={0.8} />
        <BuildingGroup id="restaurant" onSelect={onSelect} />
        <Tree x={5.6} y={0.3} kind="pine" scale={0.8} />
        <BuildingGroup id="supermarket" onSelect={onSelect} />
        <Tree x={9.8} y={4.0} scale={0.85} />
        <Lamp x={5.9} y={4.1} />
        {/* Traffic */}
        <Car from={[5.6, 5.25]} to={[10, 5.25]} dir="x" color="#ef7e63" dur={7} delay={0} />
        <Car from={[10, 4.75]} to={[5.6, 4.75]} dir="x" color="#e8b65c" dur={8} delay={3} />
        <Car from={[4.75, 5.6]} to={[4.75, 10]} dir="y" color="#8f7ee6" dur={7.5} delay={1.5} />
        <Car from={[5.25, 10]} to={[5.25, 5.6]} dir="y" color="#70d6a9" dur={9} delay={5} />
        {/* Front quadrant */}
        <Lamp x={4.1} y={5.9} />
        <Tree x={4.0} y={9.7} kind="pine" scale={0.9} />
        <BuildingGroup id="coffee" onSelect={onSelect} />
        <Lamp x={5.9} y={5.9} />
        <Tree x={9.75} y={6.1} />
        <Tree x={6.0} y={9.8} kind="pine" scale={0.85} />
        <Tree x={9.6} y={9.6} scale={0.9} />
      </svg>
      {/* HTML overlays: crisp text in any language, real buttons for keyboard users */}
      <div className="absolute inset-0" dir={lang === "ar" ? "rtl" : "ltr"}>
        {(["restaurant", "supermarket", "coffee"] as BusinessId[]).map((id) => (
          <BuildingLabel key={id} id={id} onSelect={onSelect} />
        ))}
      </div>
    </div>
  );
}
