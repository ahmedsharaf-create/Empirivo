"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, CheckCircle2, Flame, Lightbulb, Play, RotateCcw, Store, Target, XCircle } from "lucide-react";
import { LESSONS } from "@/data/lessons";
import { CHALLENGES, SCENARIO, type ChallengeConfig, type ChallengeControl, type ChallengeDecisions, type ChallengeMetric } from "@/data/challenges";
import { dispatch } from "@/lib/game/store";
import { useGame, useI18n, withGame } from "@/lib/game/hooks";
import { evaluateChallenge, simulateChallengeDay } from "@/lib/simulation/challenge";
import type { TranslationKey } from "@/lib/localization";
import { Button, Card, Pill, ProgressBar } from "@/components/ui/primitives";
import { CoinIcon, GemIcon, XpIcon } from "@/components/ui/icons";

function Stepper({ label, value, display, min, max, step, onChange }: { label: string; value: number; display: string; min: number; max: number; step: number; onChange: (v: number) => void }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl bg-navy/5 p-2.5">
      <span className="font-bold">{label}</span>
      <div className="flex items-center gap-2">
        <button type="button" className="grid size-10 place-items-center rounded-full bg-paper text-xl font-black shadow-card disabled:opacity-40" onClick={() => onChange(value - step)} disabled={value <= min} aria-label={`${label} −`}>
          −
        </button>
        <span className="min-w-14 text-center text-lg font-extrabold tabular-nums">{display}</span>
        <button type="button" className="grid size-10 place-items-center rounded-full bg-paper text-xl font-black shadow-card disabled:opacity-40" onClick={() => onChange(value + step)} disabled={value >= max} aria-label={`${label} +`}>
          +
        </button>
      </div>
    </div>
  );
}

function Choice({ label, options, value, onChange }: { label: string; options: string[]; value: number; onChange: (v: number) => void }) {
  return (
    <fieldset className="rounded-2xl bg-navy/5 p-2.5">
      <legend className="sr-only">{label}</legend>
      <div className="mb-2 font-bold" aria-hidden="true">{label}</div>
      <div className={`grid gap-1.5 ${options.length > 3 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3"}`}>
        {options.map((o, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={value === i}
            onClick={() => onChange(i)}
            className={`min-h-11 rounded-xl px-2 text-sm font-bold transition ${value === i ? "bg-navy text-cream" : "bg-paper hover:bg-navy/10"}`}
          >
            {o}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function ChallengeRunner({ ch, onBack }: { ch: ChallengeConfig; onBack: () => void }) {
  const { game } = useGame();
  const { t, l, num, coins, price, pct } = useI18n();
  const [d, setD] = useState<ChallengeDecisions>(ch.start);
  const [result, setResult] = useState<ReturnType<typeof evaluateChallenge> | null>(null);
  const [wasCompleted] = useState(!!game.challenges[ch.id]?.completed);
  const progress = game.challenges[ch.id];
  const preview = simulateChallengeDay(d, ch.market);
  const lesson = ch.lesson ? LESSONS.find((x) => x.id === ch.lesson) : undefined;
  const market = { ...SCENARIO, ...ch.market };

  const update = (patch: Partial<ChallengeDecisions>) => {
    setD((prev) => ({ ...prev, ...patch }));
    setResult(null);
  };

  const run = () => {
    const r = evaluateChallenge(ch, d);
    setResult(r);
    dispatch({ type: "CHALLENGE_ATTEMPT", challengeId: ch.id, score: r.score, success: r.success });
  };

  const fmt = (m: ChallengeMetric, v: number) => (m === "quality" || m === "margin" ? pct(v) : m === "served" ? num(v) : coins(v));

  const controls: Record<ChallengeControl, React.ReactNode> = {
    price: (
      <Stepper key="price" label={t("ch.ctl.price")} value={d.price} display={price(d.price)} min={SCENARIO.minPrice} max={SCENARIO.maxPrice} step={SCENARIO.priceStep} onChange={(v) => update({ price: v })} />
    ),
    staff: <Stepper key="staff" label={t("ch.ctl.staff")} value={d.staff} display={num(d.staff)} min={0} max={SCENARIO.maxStaff} step={1} onChange={(v) => update({ staff: v })} />,
    marketing: (
      <Choice key="mk" label={t("ch.ctl.marketing")} value={d.marketing} onChange={(v) => update({ marketing: v })} options={[0, 1, 2, 3].map((i) => t(`ch.mk.${i}` as TranslationKey))} />
    ),
    supplier: (
      <Choice key="sup" label={t("ch.ctl.supplier")} value={d.supplier} onChange={(v) => update({ supplier: v })} options={[0, 1, 2].map((i) => t(`ch.sup.${i}` as TranslationKey))} />
    ),
  };

  const shown = result?.outcome ?? preview;
  const rows: { k: TranslationKey; v: string }[] = [
    { k: "ch.m.demand", v: t("ch.perDay", { n: num(shown.demand) }) },
    { k: "ch.m.served", v: t("ch.perDay", { n: num(shown.served) }) },
    { k: "ch.m.revenue", v: coins(shown.revenue) },
    { k: "ch.m.expenses", v: coins(shown.expenses) },
    { k: "ch.m.profit", v: coins(shown.profit) },
    { k: "ch.m.quality", v: pct(shown.quality) },
    { k: "ch.m.margin", v: pct(shown.margin) },
  ];

  return (
    <article className="mx-auto flex max-w-4xl flex-col gap-4">
      <button type="button" onClick={onBack} className="flex w-fit items-center gap-1.5 rounded-full px-2 py-1 font-bold text-navy-soft hover:bg-navy/5">
        <ArrowLeft className="size-4 rtl:rotate-180" /> {t("ch.back")}
      </button>
      <header>
        <h1 className="text-3xl font-extrabold">{l(ch.title)}</h1>
        <p className="font-medium text-navy-soft">{l(ch.story)}</p>
      </header>

      <Card className="bg-navy p-4 text-cream">
        <div className="flex items-center gap-2 font-extrabold text-growth">
          <Target className="size-5" /> {t("ch.objective")}
        </div>
        <p className="text-lg font-bold">{l(ch.goal)}</p>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm font-bold">
          <span>{t("ch.reward")}:</span>
          <Pill className="bg-gold-light text-navy"><CoinIcon className="size-4" />{coins(ch.reward.coins)}</Pill>
          <Pill className="bg-violet text-white"><XpIcon className="size-4" />{num(ch.reward.xp)} XP</Pill>
          <Pill className="bg-growth-light text-navy"><GemIcon className="size-4" />{num(ch.reward.gems)}</Pill>
          {progress && <span className="ms-auto text-cream/70">{t("ch.attempts", { n: num(progress.attempts) })}</span>}
        </div>
      </Card>

      <Card className="p-4">
        <h2 className="mb-2 flex items-center gap-2 font-extrabold">
          <Store className="size-5 text-growth-dark" /> {t("ch.market")}
        </h2>
        <dl className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
          {(
            [
              ["ch.mkt.customers", t("ch.perDay", { n: num(market.baseCustomers) }), ch.market?.baseCustomers],
              ["ch.mkt.rent", coins(market.rent), ch.market?.rent],
              ["ch.mkt.salary", coins(market.salary), ch.market?.salary],
              ["ch.mkt.fairPrice", price(market.referencePrice), ch.market?.referencePrice],
            ] as const
          ).map(([k, v, changed]) => (
            <div key={k} className={`rounded-xl p-2.5 ${changed !== undefined ? "bg-gold-light ring-2 ring-gold" : "bg-navy/5"}`}>
              <dt className="text-[11px] font-bold text-navy-soft">{t(k)}</dt>
              <dd className="font-extrabold tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
        {lesson && (
          <Link href="/academy" className="mt-3 flex w-fit items-center gap-1.5 rounded-full bg-violet/10 px-3 py-1.5 text-sm font-bold text-violet hover:bg-violet/20">
            <BookOpen className="size-4" /> {t("ch.relatedLesson", { title: l(lesson.title) })}
          </Link>
        )}
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="flex flex-col gap-2.5 p-4">
          <h2 className="font-extrabold">{t("ch.decisions")}</h2>
          {ch.controls.map((c) => controls[c])}
          <details className="rounded-2xl bg-gold-light p-3 text-sm">
            <summary className="flex cursor-pointer items-center gap-1.5 font-extrabold">
              <Lightbulb className="size-4 text-gold-dark" /> {t("ch.hint")}
            </summary>
            <p className="mt-1 font-medium">{l(ch.hint)}</p>
          </details>
          <div className="mt-1 grid grid-cols-[1fr_auto] gap-2">
            <Button onClick={run} data-testid="run-challenge">
              <Play className="size-5 rtl:rotate-180" /> {t("ch.run")}
            </Button>
            <Button variant="soft" onClick={() => update(ch.start)} aria-label={t("ch.restart")}>
              <RotateCcw className="size-5" />
            </Button>
          </div>
        </Card>

        <Card className="flex flex-col gap-3 p-4">
          <h2 className="font-extrabold">{t("ch.result")}</h2>
          <dl className="grid grid-cols-2 gap-2">
            {rows.map((r) => (
              <div key={r.k} className="rounded-xl bg-navy/5 p-2.5">
                <dt className="text-[11px] font-bold text-navy-soft">{t(r.k)}</dt>
                <dd className="text-lg font-extrabold tabular-nums">{r.v}</dd>
              </div>
            ))}
          </dl>
          {(result?.objectives ?? evaluateChallenge(ch, d).objectives).map((o) => (
            <div key={o.metric}>
              <div className="mb-1 flex justify-between text-sm font-bold">
                <span>{t(`ch.m.${o.metric}` as TranslationKey)}</span>
                <span className={o.met ? "text-growth-dark" : ""}>
                  {fmt(o.metric, o.value)} / {t(o.kind === "min" ? "ch.atLeast" : "ch.atMost", { n: fmt(o.metric, o.target) })}
                </span>
              </div>
              <ProgressBar value={o.progress} color={o.met ? "bg-growth-dark" : "bg-gold"} label={t(`ch.m.${o.metric}` as TranslationKey)} />
            </div>
          ))}
          {result &&
            (result.success ? (
              <div className="flex animate-pop-in items-center gap-2 rounded-2xl bg-growth-light p-3 font-extrabold" role="status" data-testid="challenge-success">
                <CheckCircle2 className="size-6 text-growth-dark" /> {wasCompleted ? t("ch.successAgain") : t("ch.success")}
              </div>
            ) : (
              <div className="flex animate-pop-in items-center gap-2 rounded-2xl bg-coral-light p-3 font-bold" role="status" data-testid="challenge-fail">
                <XCircle className="size-6 text-coral" /> {t("ch.fail")}
              </div>
            ))}
        </Card>
      </div>
    </article>
  );
}

function ChallengesScreenInner() {
  const { game } = useGame();
  const { t, l, num, coins } = useI18n();
  const [open, setOpen] = useState<string | null>(null);
  const ch = CHALLENGES.find((c) => c.id === open);
  if (ch) return <ChallengeRunner key={ch.id} ch={ch} onBack={() => setOpen(null)} />;

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-4">
      <header>
        <h1 className="text-3xl font-extrabold">{t("ch.title")}</h1>
        <p className="font-medium text-navy-soft">{t("ch.subtitle")}</p>
        <div className="mt-2 max-w-sm">
          <div className="mb-1 text-sm font-bold">
            {t("ch.progress", { done: num(CHALLENGES.filter((c) => game.challenges[c.id]?.completed).length), total: num(CHALLENGES.length) })}
          </div>
          <ProgressBar value={CHALLENGES.filter((c) => game.challenges[c.id]?.completed).length / CHALLENGES.length} label={t("ch.title")} />
        </div>
      </header>
      <ul className="grid gap-3 md:grid-cols-3">
        {CHALLENGES.map((c, i) => {
          const p = game.challenges[c.id];
          return (
            <li key={c.id}>
              <Card className="flex h-full flex-col gap-3 p-4">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <span className="grid size-11 place-items-center rounded-2xl bg-gold-light text-lg font-extrabold">{num(i + 1)}</span>
                    <span className="flex items-center text-coral" aria-label={t(`ch.diff.${c.difficulty}` as TranslationKey)} title={t(`ch.diff.${c.difficulty}` as TranslationKey)}>
                      {Array.from({ length: c.difficulty }, (_, k) => (
                        <Flame key={k} className="size-4" />
                      ))}
                    </span>
                  </span>
                  <Pill className={p?.completed ? "bg-growth text-navy" : "bg-navy/8"}>
                    {p?.completed ? t("ch.completed") : p ? t("ch.inProgress", { n: num(Math.round(p.bestScore * 100)) }) : t("ch.notStarted")}
                  </Pill>
                </div>
                <div className="flex-1">
                  <h2 className="text-lg font-extrabold leading-tight">{l(c.title)}</h2>
                  <p className="mt-1 text-sm font-medium text-navy-soft">{l(c.goal)}</p>
                </div>
                <div className="flex items-center gap-1.5 text-sm font-bold">
                  <CoinIcon className="size-4" /> {coins(c.reward.coins)} · <XpIcon className="size-4" /> {num(c.reward.xp)}
                </div>
                <Button variant={p?.completed ? "soft" : "primary"} onClick={() => setOpen(c.id)} data-testid={`challenge-${c.id}`}>
                  <Play className="size-4 rtl:rotate-180" /> {t("ch.open")}
                </Button>
              </Card>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export const ChallengesScreen = withGame(ChallengesScreenInner);
