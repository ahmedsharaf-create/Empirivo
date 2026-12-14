"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, GraduationCap, ListChecks, Target, Trophy, UserRound, type LucideIcon } from "lucide-react";
import { useGame, useI18n } from "@/lib/game/hooks";
import { readyMissionCount } from "@/lib/missions/missions";
import type { TranslationKey } from "@/lib/localization";
import { BrandMark } from "@/components/ui/icons";

const ITEMS: { href: string; key: TranslationKey; icon: LucideIcon }[] = [
  { href: "/", key: "nav.empire", icon: Building2 },
  { href: "/academy", key: "nav.academy", icon: GraduationCap },
  { href: "/challenges", key: "nav.challenges", icon: Target },
  { href: "/missions", key: "nav.missions", icon: ListChecks },
  { href: "/rankings", key: "nav.rankings", icon: Trophy },
  { href: "/profile", key: "nav.profile", icon: UserRound },
];

function useNav() {
  const pathname = usePathname();
  const { game } = useGame();
  const ready = readyMissionCount(game.missions);
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  return { isActive, ready };
}

/** Mobile / tablet bottom tab bar. */
export function BottomNav() {
  const { t } = useI18n();
  const { isActive, ready } = useNav();
  return (
    <nav
      aria-label={t("nav.main")}
      className="fixed inset-x-0 bottom-0 z-40 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden"
    >
      <ul className="mx-auto flex max-w-lg items-stretch justify-between gap-1 rounded-[1.6rem] bg-navy p-1.5 shadow-2xl">
        {ITEMS.map(({ href, key, icon: Icon }) => {
          const active = isActive(href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                data-tour={`nav-${key.slice(4)}`}
                aria-current={active ? "page" : undefined}
                className={`relative flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 text-[11px] font-bold transition focus-visible:outline-2 focus-visible:outline-growth ${
                  active ? "bg-growth text-navy" : "text-cream/75 hover:text-cream"
                }`}
              >
                <Icon className="size-5" aria-hidden="true" />
                <span className="max-w-full truncate leading-tight">{t(key)}</span>
                {href === "/missions" && ready > 0 && (
                  <span className="absolute end-2 top-1 grid size-5 place-items-center rounded-full bg-gold text-[10px] font-black text-navy">
                    {ready}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Desktop side rail with branding. */
export function SideNav() {
  const { t } = useI18n();
  const { isActive, ready } = useNav();
  return (
    <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-6 p-5 lg:flex">
      <div className="flex items-center gap-3">
        <BrandMark className="size-11" />
        <div className="leading-tight">
          <div className="text-xl font-extrabold">{t("app.name")}</div>
          <div className="text-xs font-bold text-navy-soft">{t("app.subtitle")}</div>
        </div>
      </div>
      <nav aria-label={t("nav.main")}>
        <ul className="flex flex-col gap-1.5">
          {ITEMS.map(({ href, key, icon: Icon }) => {
            const active = isActive(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  data-tour={`nav-${key.slice(4)}`}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-12 items-center gap-3 rounded-2xl px-4 font-bold transition focus-visible:outline-3 focus-visible:outline-navy ${
                    active ? "bg-navy text-cream shadow-card" : "text-navy hover:bg-navy/5"
                  }`}
                >
                  <Icon className="size-5" aria-hidden="true" />
                  <span className="flex-1">{t(key)}</span>
                  {href === "/missions" && ready > 0 && (
                    <span className="grid size-6 place-items-center rounded-full bg-gold text-xs font-black text-navy">{ready}</span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="mt-auto rounded-3xl bg-navy p-4 text-cream">
        <div className="text-lg font-extrabold leading-tight">{t("app.tagline")}</div>
        <div className="mt-1 text-[11px] font-bold tracking-[0.2em] text-growth">{t("app.phrase")}</div>
      </div>
    </aside>
  );
}
