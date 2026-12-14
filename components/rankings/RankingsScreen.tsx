"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarClock, Crown, Globe2, MapPin, Medal, Pencil, RefreshCw, Trophy, WifiOff } from "lucide-react";
import { useGame, useI18n, withGame } from "@/lib/game/hooks";
import { fetchBoard, flagOf, scoreOf, submitScore, type Board, type BoardResult, type BoardRow } from "@/lib/leaderboard/client";
import type { Scope } from "@/lib/leaderboard/server";
import type { TranslationKey } from "@/lib/localization";
import { getSnapshot } from "@/lib/game/store";
import { Button, Card, Pill } from "@/components/ui/primitives";
import { CoinIcon } from "@/components/ui/icons";
import { PlayerNameForm } from "./PlayerNameForm";

const TABS: { id: Scope; key: TranslationKey; icon: typeof Trophy }[] = [
  { id: "weekly", key: "rank.tab.weekly", icon: CalendarClock },
  { id: "country", key: "rank.tab.country", icon: MapPin },
  { id: "overall", key: "rank.tab.overall", icon: Globe2 },
];

/** Milliseconds until the weekly league resets (Monday 00:00 UTC). */
function msToWeekReset(now: number): number {
  const d = new Date(now);
  const day = (d.getUTCDay() + 6) % 7; // Monday = 0
  const next = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - day + 7);
  return next - now;
}

function useCountryName() {
  const { lang } = useI18n();
  return useCallback(
    (code: string) => {
      if (!/^[A-Z]{2}$/.test(code) || code === "ZZ") return null;
      try {
        return new Intl.DisplayNames([lang === "ar" ? "ar" : "en"], { type: "region" }).of(code) ?? code;
      } catch {
        return code;
      }
    },
    [lang],
  );
}

function RankBadge({ rank }: { rank: number }) {
  const { num } = useI18n();
  if (rank === 1) return <Crown className="size-6 text-gold-dark" aria-label="1" />;
  if (rank <= 3) return <Medal className={`size-6 ${rank === 2 ? "text-navy-soft" : "text-coral"}`} aria-label={String(rank)} />;
  return <span className="text-sm font-extrabold tabular-nums text-navy-soft">{num(rank)}</span>;
}

function Row({ row }: { row: BoardRow }) {
  const { t, coins } = useI18n();
  return (
    <li
      className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 ${row.me ? "bg-growth-light ring-2 ring-growth-dark" : row.rank <= 3 ? "bg-gold-light/60" : "bg-navy/5"}`}
      data-testid={row.me ? "my-rank-row" : undefined}
    >
      <span className="grid w-8 shrink-0 place-items-center">
        <RankBadge rank={row.rank} />
      </span>
      <span className="text-xl" aria-hidden="true">{flagOf(row.country)}</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-extrabold" dir="auto">
          {row.name} {row.me && <span className="text-xs font-bold text-growth-dark">({t("rank.you")})</span>}
        </span>
        {row.business && (
          <span className="block truncate text-xs font-semibold text-navy-soft" dir="auto">
            {row.business}
          </span>
        )}
      </span>
      <span className="flex items-center gap-1 font-extrabold tabular-nums">
        <CoinIcon className="size-4" />
        {coins(row.score)}
      </span>
    </li>
  );
}

function BoardView({ result, scope, onRetry }: { result: BoardResult | null; scope: Scope; onRetry: () => void }) {
  const { t, num, coins } = useI18n();
  const countryName = useCountryName();

  if (!result) {
    return (
      <ul className="flex flex-col gap-2" aria-busy="true">
        {Array.from({ length: 5 }, (_, i) => (
          <li key={i} className="h-14 animate-pulse rounded-2xl bg-navy/5" />
        ))}
      </ul>
    );
  }
  if (!result.ok) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl bg-navy/5 p-6 text-center" role="status">
        <WifiOff className="size-8 text-navy-soft" />
        <p className="font-bold">{t(result.error === "not_configured" ? "rank.notConfigured" : "rank.error")}</p>
        {result.error !== "not_configured" && (
          <Button variant="soft" onClick={onRetry}>
            <RefreshCw className="size-4" /> {t("rank.retry")}
          </Button>
        )}
      </div>
    );
  }

  const board: Board = result.board;
  const country = countryName(board.country);
  const meInList = board.rows.some((r) => r.me);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-navy-soft">
        <span>
          {scope === "country"
            ? country
              ? `${flagOf(board.country)} ${country}`
              : t("rank.unknownCountry")
            : scope === "weekly"
              ? t("rank.weeklyHelp")
              : t("rank.overallHelp")}
        </span>
        <span>{t("rank.players", { n: num(board.players) })}</span>
      </div>
      {board.rows.length === 0 ? (
        <p className="rounded-2xl bg-navy/5 p-6 text-center font-bold" data-testid="rank-empty">
          {t("rank.empty")}
        </p>
      ) : (
        <ol className="flex flex-col gap-1.5" data-testid="rank-list">
          {board.rows.map((r) => (
            <Row key={`${r.rank}-${r.name}-${r.country}`} row={r} />
          ))}
        </ol>
      )}
      {board.me && !meInList && (
        <div className="rounded-2xl bg-growth-light p-3 text-sm font-bold" data-testid="my-rank-summary">
          {t("rank.yourPosition", { rank: num(board.me.rank), score: coins(board.me.score) })}
        </div>
      )}
    </div>
  );
}

function RankingsScreenInner() {
  const { game } = useGame();
  const { t, coins, duration } = useI18n();
  const [scope, setScope] = useState<Scope>("weekly");
  const [result, setResult] = useState<BoardResult | null>(null);
  const [editing, setEditing] = useState(false);
  const [reload, setReload] = useState(0);
  const named = !!game.playerName;

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setResult(null);
      // Push the latest score first so the board includes it.
      const snap = getSnapshot();
      if (snap?.game.playerName) await submitScore(snap.game);
      const r = await fetchBoard(scope);
      if (!cancelled) setResult(r);
    })();
    return () => {
      cancelled = true;
    };
  }, [scope, reload, game.playerName]);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4">
      <header className="rounded-[2rem] bg-navy p-5 text-cream sm:p-6">
        <div className="flex items-center gap-3">
          <Trophy className="size-10 text-gold" />
          <div>
            <h1 className="text-2xl font-extrabold sm:text-3xl">{t("rank.title")}</h1>
            <p className="text-sm font-medium text-cream/80">{t("rank.subtitle")}</p>
          </div>
        </div>
        {named && !editing && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-lg font-extrabold" dir="auto">{game.playerName}</span>
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="grid size-9 place-items-center rounded-full bg-cream/10 hover:bg-cream/20"
              aria-label={t("name.edit")}
              data-testid="edit-player-name"
            >
              <Pencil className="size-4" />
            </button>
            <Pill className="ms-auto bg-gold text-navy">
              <CoinIcon className="size-4" /> {t("rank.yourScore", { n: coins(scoreOf(game)) })}
            </Pill>
          </div>
        )}
      </header>

      {(!named || editing) && (
        <Card className="p-4">
          {!named && <p className="mb-3 font-bold">{t("rank.joinPrompt")}</p>}
          <PlayerNameForm onDone={() => setEditing(false)} />
        </Card>
      )}

      <Card className="p-4">
        <div role="tablist" aria-label={t("rank.title")} className="mb-4 grid grid-cols-3 gap-1.5">
          {TABS.map(({ id, key, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={scope === id}
              onClick={() => setScope(id)}
              data-testid={`rank-tab-${id}`}
              className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-2xl px-2 text-xs font-bold transition sm:flex-row sm:gap-1.5 sm:text-sm ${
                scope === id ? "bg-navy text-cream shadow-card" : "bg-navy/5 hover:bg-navy/10"
              }`}
            >
              <Icon className="size-4" aria-hidden="true" />
              {t(key)}
            </button>
          ))}
        </div>
        {scope === "weekly" && (
          <p className="mb-3 flex items-center gap-1.5 rounded-xl bg-gold-light px-3 py-2 text-sm font-bold">
            <CalendarClock className="size-4 text-gold-dark" />
            {t("rank.resetsIn", { time: duration(Math.floor(msToWeekReset(game.lastActive) / 1000)) })}
          </p>
        )}
        <BoardView result={result} scope={scope} onRetry={() => setReload((n) => n + 1)} />
      </Card>

      <p className="text-center text-xs font-semibold text-navy-soft">{t("rank.fairPlay")}</p>
    </div>
  );
}

export const RankingsScreen = withGame(RankingsScreenInner);
