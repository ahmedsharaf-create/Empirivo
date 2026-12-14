"use client";

import { dispatch } from "@/lib/game/store";
import { OFFLINE_DOUBLE_GEMS } from "@/lib/game/reducer";
import { useGame, useI18n } from "@/lib/game/hooks";
import { Button, Modal } from "@/components/ui/primitives";
import { CoinIcon, GemIcon } from "@/components/ui/icons";

/** "Welcome back" popup with the coins earned while the player was away. */
export function OfflineModal() {
  const { game } = useGame();
  const { t, coins, duration } = useI18n();
  const report = game.pendingOffline;
  const collect = (double: boolean) => dispatch({ type: "COLLECT_OFFLINE", double });

  return (
    <Modal open={!!report} onClose={() => collect(false)} title={t("offline.title")} closeLabel={t("dash.close")}>
      {report && (
        <div className="text-center">
          <p className="font-semibold text-navy-soft">{t("offline.body", { time: duration(report.seconds) })}</p>
          <div className="mx-auto my-5 flex w-fit items-center gap-3 rounded-3xl bg-gold-light px-6 py-4 animate-pop-in">
            <CoinIcon className="size-12 animate-bob" />
            <span className="text-4xl font-extrabold tabular-nums">+{coins(report.coins)}</span>
          </div>
          {report.capped && <p className="mb-4 text-sm font-bold text-gold-dark">{t("offline.capped")}</p>}
          <div className="flex flex-col gap-3">
            <Button variant="primary" className="w-full text-lg" onClick={() => collect(false)} autoFocus>
              {t("offline.collect")}
            </Button>
            <Button variant="gold" className="w-full" onClick={() => collect(true)} disabled={game.gems < OFFLINE_DOUBLE_GEMS}>
              <GemIcon className="size-5" />
              {t("offline.double", { gems: OFFLINE_DOUBLE_GEMS })}
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
