"use client";

import { BookOpen, Coffee, Coins, Crown, GraduationCap, Lock, Megaphone, Store, Trophy, User, Wrench, type LucideIcon } from "lucide-react";
import { ACHIEVEMENTS, type AchievementConfig } from "@/data/achievements";
import { CHALLENGES } from "@/data/challenges";
import { LESSONS } from "@/data/lessons";
import { BUSINESS_IDS } from "@/data/businesses";
import { useGame, useI18n, withGame } from "@/lib/game/hooks";
import { unlockedCount } from "@/lib/game/selectors";
import { xpToNext } from "@/lib/progression/levels";
import type { TranslationKey } from "@/lib/localization";
import { Card, Pill, ProgressBar } from "@/components/ui/primitives";
import { BrandMark, GemIcon } from "@/components/ui/icons";

const ICONS: Record<AchievementConfig["icon"], LucideIcon> = {
  wrench: Wrench,
  user: User,
  book: BookOpen,
  coins: Coins,
  store: Store,
  megaphone: Megaphone,
  graduation: GraduationCap,
  trophy: Trophy,
  coffee: Coffee,
  crown: Crown,
};

function ProfileScreenInner() {
  const { game } = useGame();
  const { t, l, num, coins } = useI18n();
  const next = xpToNext(game.level);
  const unlockedAch = ACHIEVEMENTS.filter((a) => game.achievements[a.id]).length;
  const lessonsDone = LESSONS.filter((x) => game.lessons[x.id]?.completed).length;
  const challengesDone = CHALLENGES.filter((c) => game.challenges[c.id]?.completed).length;

  const stats: { k: TranslationKey; v: string }[] = [
    { k: "pf.totalEarned", v: coins(game.stats.coinsEarned) },
    { k: "pf.businesses", v: `${num(unlockedCount(game))}/${num(BUSINESS_IDS.length)}` },
    { k: "pf.lessons", v: `${num(lessonsDone)}/${num(LESSONS.length)}` },
    { k: "pf.challenges", v: `${num(challengesDone)}/${num(CHALLENGES.length)}` },
    { k: "pf.upgrades", v: num(game.stats.upgradesBought) },
    { k: "pf.hires", v: num(game.stats.employeesHired) },
    { k: "pf.campaigns", v: num(game.stats.campaignsLaunched) },
    { k: "pf.skillPoints", v: num(game.skillPoints) },
  ];

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-4">
      <h1 className="sr-only">{t("pf.title")}</h1>
      <Card className="flex flex-wrap items-center gap-4 bg-navy p-5 text-cream">
        <BrandMark className="size-16" />
        <div className="min-w-0 flex-1">
          <div className="text-2xl font-extrabold">{t("pf.player")}</div>
          <div className="font-bold text-growth">{t("pf.level", { level: num(game.level) })}</div>
          <ProgressBar value={game.xp / next} color="bg-violet" className="mt-2 bg-cream/15" label={t("hud.xp", { xp: num(game.xp), next: num(next) })} />
          <div className="mt-1 text-xs font-bold text-cream/70">{t("hud.xp", { xp: num(game.xp), next: num(next) })}</div>
        </div>
      </Card>

      <section>
        <h2 className="mb-2 px-1 text-lg font-extrabold">{t("pf.stats")}</h2>
        <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.k} className="rounded-2xl bg-paper p-3 shadow-card">
              <dt className="text-xs font-bold text-navy-soft">{t(s.k)}</dt>
              <dd className="text-xl font-extrabold tabular-nums">{s.v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <div className="mb-2 flex items-center justify-between px-1">
          <h2 className="text-lg font-extrabold">{t("pf.achievements")}</h2>
          <Pill className="bg-gold text-navy">
            {num(unlockedAch)}/{num(ACHIEVEMENTS.length)}
          </Pill>
        </div>
        <ul className="grid gap-2.5 sm:grid-cols-2">
          {ACHIEVEMENTS.map((a) => {
            const unlocked = !!game.achievements[a.id];
            const Icon = unlocked ? ICONS[a.icon] : Lock;
            return (
              <li key={a.id} data-testid={`ach-${a.id}`} data-unlocked={unlocked}>
                <Card className={`flex items-center gap-3 p-3.5 ${unlocked ? "" : "opacity-60"}`}>
                  <div className={`grid size-12 shrink-0 place-items-center rounded-2xl ${unlocked ? "bg-gold text-navy" : "bg-navy/10 text-navy-soft"}`}>
                    <Icon className="size-6" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-extrabold leading-tight">{l(a.title)}</div>
                    <div className="text-xs font-medium text-navy-soft">{l(a.description)}</div>
                  </div>
                  <Pill className={unlocked ? "bg-growth-light" : "bg-navy/5"}>
                    <GemIcon className="size-3.5" /> {num(a.gems)}
                  </Pill>
                  <span className="sr-only">{unlocked ? t("pf.unlocked") : t("pf.locked")}</span>
                </Card>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

export const ProfileScreen = withGame(ProfileScreenInner);
