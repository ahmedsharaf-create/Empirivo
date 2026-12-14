"use client";

import { useState } from "react";
import type { TryItKind } from "@/data/lessons";
import { breakEvenUnits, cogs, priceDemandFactor, profitMargin, revenue } from "@/lib/economy/formulas";
import { useI18n } from "@/lib/game/hooks";
import type { TranslationKey } from "@/lib/localization";

function Slider({ label, value, min, max, step, onChange }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void }) {
  const { price } = useI18n();
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <label className="block">
      <span className="flex justify-between text-xs font-bold text-navy-soft">
        <span>{label}</span>
        <span className="tabular-nums text-navy">{price(value)}</span>
      </span>
      <input
        type="range"
        className="game-range mt-2 w-full"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ "--fill": `${fill}%` } as React.CSSProperties}
      />
    </label>
  );
}

function Out({ label, value, tone }: { label: string; value: string; tone?: "good" | "bad" }) {
  return (
    <div className={`rounded-xl p-2.5 ${tone === "good" ? "bg-growth-light" : tone === "bad" ? "bg-coral-light" : "bg-navy/5"}`}>
      <div className="text-[11px] font-bold text-navy-soft">{label}</div>
      <div className="text-lg font-extrabold tabular-nums">{value}</div>
    </div>
  );
}

/** Small interactive calculators: change the inputs and watch the formula respond. */
export function TryIt({ kind }: { kind: TryItKind }) {
  const { t, coins, pct, num } = useI18n();
  const [units, setUnits] = useState(100);
  const [price, setPrice] = useState(4);
  const [unitCost, setUnitCost] = useState(1.5);
  const [fixed, setFixed] = useState(200);
  const L = (k: TranslationKey) => t(k);

  const rev = revenue(units, price);
  const variable = cogs(units, unitCost);
  const profit = rev - variable - fixed;

  if (kind === "pricing") {
    const capacity = 100;
    const demand = 130 * priceDemandFactor(price, 4);
    const served = Math.min(demand, capacity);
    const p = served * (price - unitCost) - fixed;
    return (
      <div className="flex flex-col gap-3">
        <Slider label={L("try.price")} value={price} min={1} max={10} step={0.5} onChange={setPrice} />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Out label={L("try.demand")} value={num(demand)} />
          <Out label={L("try.capacity")} value={num(capacity)} />
          <Out label={L("try.served")} value={num(served)} />
          <Out label={L("try.profit")} value={coins(p)} tone={p >= 0 ? "good" : "bad"} />
        </div>
      </div>
    );
  }

  const outputs: Record<Exclude<TryItKind, "pricing">, { label: TranslationKey; value: string; tone?: "good" | "bad" }[]> = {
    revenueProfit: [
      { label: "try.revenue", value: coins(rev) },
      { label: "try.costs", value: coins(variable + fixed) },
      { label: "try.profit", value: coins(profit), tone: profit >= 0 ? "good" : "bad" },
    ],
    fixedVariable: [
      { label: "try.fixed", value: coins(fixed) },
      { label: "try.variable", value: coins(variable) },
      { label: "try.costs", value: coins(variable + fixed) },
    ],
    margin: [
      { label: "try.revenue", value: coins(rev) },
      { label: "try.profit", value: coins(profit), tone: profit >= 0 ? "good" : "bad" },
      { label: "try.margin", value: pct(profitMargin(profit, rev), 1) },
    ],
    breakEven: [
      { label: "try.fixed", value: coins(fixed) },
      { label: "try.unitCost", value: coins(unitCost) },
      {
        label: "try.breakEven",
        value: (() => {
          const be = breakEvenUnits(fixed, price, unitCost);
          return be === null ? t("try.impossible") : num(Math.ceil(be));
        })(),
      },
    ],
  };

  return (
    <div className="flex flex-col gap-3">
      {kind !== "breakEven" && <Slider label={L("try.units")} value={units} min={0} max={300} step={10} onChange={setUnits} />}
      <Slider label={L("try.price")} value={price} min={1} max={10} step={0.5} onChange={setPrice} />
      <Slider label={L("try.unitCost")} value={unitCost} min={0.5} max={6} step={0.5} onChange={setUnitCost} />
      <Slider label={L("try.fixed")} value={fixed} min={0} max={600} step={50} onChange={setFixed} />
      <div className="grid grid-cols-3 gap-2">
        {outputs[kind].map((o) => (
          <Out key={o.label} label={L(o.label)} value={o.value} tone={o.tone} />
        ))}
      </div>
    </div>
  );
}
