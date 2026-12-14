"use client";

import Link from "next/link";
import { CheckCircle2, Clock, Gift } from "lucide-react";
import { MISSIONS } from "@/data/missions";
import { dispatch } from "@/lib/game/store";
import { useGame, useI18n, withGame } from "@/lib/game/hooks";
import { missionProgress, missionStatus } from "@/lib/missions/missions";
import { nowOf } from "@/lib/game/selectors";
import { Button, Card, Pill, ProgressBar } from "@/components/ui/primitives";
import { CoinIcon, GemIcon, XpIcon } from "@/components/ui/icons";

/** Where the "Go" button takes the player for each mission. */
const GO: Record<string, string> = { lesson: "/academy" };

function secondsToMidnight(now: number): number {
  const d = new Date(now);
  const next = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
  return Math.max(0, (next.getTime() - now) / 1000);
}

function MissionsScreenInner() {
  const { game } = useGame();
  const { t, l, num, coins, duration } = useI18n();
  const done = MISSIONS.filter((m) => missionStatus(game.missions, m) === "claimed").length;

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4">
      <header className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-3xl font-extrabold">{t("ms.title")}</h1>
          <p className="font-medium text-navy-soft">{t("ms.subtitle")}</p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <Pill className="bg-navy text-cream">{t("ms.done", { done: num(done), total: num(MISSIONS.length) })}</Pill>
          <span className="flex items-center gap-1 text-xs font-bold text-navy-soft">
            <Clock className="size-3.5" /> {t("ms.resetsIn", { time: duration(secondsToMidnight(nowOf(game))) })}
          </span>
        </div>
      </header>
      <ul className="flex flex-col gap-3">
        {MISSIONS.map((m) => {
          const status = missionStatus(game.missions, m);
          const p = missionProgress(game.missions, m);
          return (
            <li key={m.id}>
              <Card className={`flex flex-wrap items-center gap-3 p-4 ${status === "claimed" ? "opacity-70" : ""} ${status === "ready" ? "ring-2 ring-gold" : ""}`}>
                <div className={`grid size-12 shrink-0 place-items-center rounded-2xl ${status === "claimed" ? "bg-growth text-navy" : status === "ready" ? "bg-gold text-navy" : "bg-navy/8"}`}>
                  {status === "claimed" ? <CheckCircle2 className="size-6" /> : <Gift className={`size-6 ${status === "ready" ? "animate-bob" : ""}`} />}
                </div>
                <div className="min-w-0 flex-1 basis-48">
                  <div className="font-extrabold leading-tight">{l(m.title)}</div>
                  <p className="text-xs font-medium text-navy-soft">{l(m.instructions)}</p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <ProgressBar value={p / m.target} className="h-2" label={l(m.title)} />
                    <span className="shrink-0 text-xs font-bold tabular-nums">{t("ms.progress", { p: num(p), t: num(m.target) })}</span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {m.reward.coins > 0 && <Pill className="bg-gold-light"><CoinIcon className="size-3.5" />{coins(m.reward.coins)}</Pill>}
                    {m.reward.xp > 0 && <Pill className="bg-violet/15"><XpIcon className="size-3.5" />{num(m.reward.xp)} XP</Pill>}
                    {m.reward.gems > 0 && <Pill className="bg-growth-light"><GemIcon className="size-3.5" />{num(m.reward.gems)}</Pill>}
                  </div>
                </div>
                {status === "ready" && (
                  <Button variant="gold" onClick={() => dispatch({ type: "CLAIM_MISSION", missionId: m.id })} data-testid={`claim-${m.id}`}>
                    {t("ms.claim")}
                  </Button>
                )}
                {status === "claimed" && <span className="text-sm font-bold text-growth-dark">{t("ms.claimed")}</span>}
                {status === "active" && (
                  <Link href={GO[m.id] ?? "/"} className="rounded-2xl bg-navy/5 px-4 py-2.5 text-sm font-bold hover:bg-navy/10">
                    {t("ms.go")}
                  </Link>
                )}
              </Card>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export const MissionsScreen = withGame(MissionsScreenInner);
