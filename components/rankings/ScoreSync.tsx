"use client";

import { useEffect } from "react";
import { getSnapshot } from "@/lib/game/store";
import { SYNC_INTERVAL_MS, submitScore } from "@/lib/leaderboard/client";

/** Sends the player's score every couple of minutes while the game is open and visible. */
export function ScoreSync() {
  useEffect(() => {
    const push = () => {
      const snap = getSnapshot();
      if (snap?.game.playerName && document.visibilityState === "visible") void submitScore(snap.game);
    };
    const timer = window.setInterval(push, SYNC_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, []);
  return null;
}
