"use client";

import { AlertCircle, CheckCircle2, Megaphone, Trophy, Sparkles } from "lucide-react";
import { ACHIEVEMENTS } from "@/data/achievements";
import { dismissToast, type Toast } from "@/lib/game/store";
import { useGame, useI18n, type I18n } from "@/lib/game/hooks";
import type { TranslationKey } from "@/lib/localization";
import { CoinIcon } from "@/components/ui/icons";

function content(toast: Toast, i: I18n) {
  const e = toast.event;
  const { t, l, coins } = i;
  switch (e.kind) {
    case "achievement": {
      const a = ACHIEVEMENTS.find((x) => x.id === e.id);
      return {
        style: "bg-navy text-cream",
        icon: <Trophy className="size-6 text-gold" />,
        title: t("toast.achievement"),
        body: a ? `${l(a.title)} · ${t("pf.gemsReward", { n: a.gems })}` : "",
      };
    }
    case "levelUp":
      return {
        style: "bg-violet text-white",
        icon: <Sparkles className="size-6" />,
        title: t("toast.levelUp", { level: i.num(e.level) }),
        body: "",
      };
    case "coins":
      return { style: "bg-gold-light text-navy", icon: <CoinIcon className="size-6" />, title: t("toast.coins", { amount: coins(e.amount) }), body: "" };
    case "campaignDone":
      return {
        style: e.result.success ? "bg-growth text-navy" : "bg-paper text-navy",
        icon: <Megaphone className="size-6" />,
        title: e.result.success
          ? t("toast.campaignSuccess", { extra: coins(e.result.extraProfit) })
          : t("toast.campaignFail", { extra: coins(e.result.extraProfit), cost: coins(e.result.cost) }),
        body: "",
      };
    case "error":
      return {
        style: "bg-coral text-white",
        icon: <AlertCircle className="size-6" />,
        title: t(e.key as TranslationKey, formatParams(e.params, i)),
        body: "",
      };
    case "success":
      return {
        style: "bg-paper text-navy",
        icon: <CheckCircle2 className="size-6 text-growth-dark" />,
        title: t(e.key as TranslationKey, formatParams(e.params, i)),
        body: "",
      };
  }
}

function formatParams(p: Record<string, string | number> | undefined, i: I18n) {
  if (!p) return undefined;
  return Object.fromEntries(Object.entries(p).map(([k, v]) => [k, typeof v === "number" ? i.coins(v) : v]));
}

export function Toasts() {
  const { toasts } = useGame();
  const i18n = useI18n();
  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top)+4.8rem)] z-[60] flex flex-col items-center gap-2 px-3"
      aria-live="polite"
      role="status"
    >
      {toasts.map((toast) => {
        const c = content(toast, i18n);
        return (
          <button
            key={toast.id}
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label={`${c.title}. ${i18n.t("toast.dismiss")}`}
            className={`pointer-events-auto flex w-full max-w-sm animate-pop-in items-center gap-3 rounded-2xl px-4 py-3 text-start shadow-xl ring-1 ring-navy/10 ${c.style}`}
          >
            <span className="shrink-0">{c.icon}</span>
            <span className="min-w-0">
              <span className="block text-sm font-extrabold leading-snug">{c.title}</span>
              {c.body && <span className="block text-xs font-semibold opacity-85">{c.body}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}
