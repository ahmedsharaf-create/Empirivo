"use client";

import { useState } from "react";
import { dispatch } from "@/lib/game/store";
import { useGame, useI18n } from "@/lib/game/hooks";
import { cleanName, isValidName, NAME_MAX, NAME_MIN } from "@/lib/game/names";
import { Button } from "@/components/ui/primitives";

/** Lets the player choose or change the empire name shown in rankings. */
export function PlayerNameForm({ onDone }: { onDone?: () => void }) {
  const { game } = useGame();
  const { t } = useI18n();
  const [value, setValue] = useState(game.playerName);
  const clean = cleanName(value);
  const valid = isValidName(clean);

  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (!valid) return;
        dispatch({ type: "SET_PLAYER_NAME", name: clean });
        onDone?.();
      }}
    >
      <label htmlFor="player-name" className="text-sm font-extrabold">
        {t("name.playerLabel")}
      </label>
      <div className="flex gap-2">
        <input
          id="player-name"
          value={value}
          maxLength={NAME_MAX + 10}
          dir="auto"
          autoComplete="nickname"
          placeholder={t("rank.namePlaceholder")}
          onChange={(e) => setValue(e.target.value)}
          className="min-h-11 min-w-0 flex-1 rounded-xl border-2 border-navy/15 bg-paper px-3 font-bold outline-none focus:border-navy"
          data-testid="player-name-input"
        />
        <Button type="submit" disabled={!valid} data-testid="save-player-name">
          {t("name.save")}
        </Button>
      </div>
      <p className={`text-xs font-semibold ${value && !valid ? "text-coral" : "text-navy-soft"}`}>{t("name.rules", { min: NAME_MIN, max: NAME_MAX })}</p>
    </form>
  );
}
