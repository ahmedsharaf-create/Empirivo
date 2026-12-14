"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Compass, Languages, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { dispatch, resetProgress } from "@/lib/game/store";
import { useGame, useI18n } from "@/lib/game/hooks";
import { playSound } from "@/lib/game/sound";
import { Button, Modal } from "@/components/ui/primitives";
import type { Lang } from "@/lib/game/types";

const LANGS: { id: Lang; label: string }[] = [
  { id: "en", label: "English" },
  { id: "ar", label: "العربية" },
];

export function SettingsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { game } = useGame();
  const { t } = useI18n();
  const [confirming, setConfirming] = useState(false);
  const router = useRouter();
  const close = () => {
    setConfirming(false);
    onClose();
  };

  return (
    <Modal open={open} onClose={close} title={t("settings.title")} closeLabel={t("dash.close")}>
      <div className="flex flex-col gap-5">
        <section>
          <h3 className="mb-2 flex items-center gap-2 font-extrabold">
            <Languages className="size-5" /> {t("settings.language")}
          </h3>
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={t("settings.language")}>
            {LANGS.map((l) => (
              <button
                key={l.id}
                type="button"
                role="radio"
                aria-checked={game.settings.lang === l.id}
                lang={l.id}
                onClick={() => dispatch({ type: "SET_LANG", lang: l.id })}
                className={`min-h-12 rounded-2xl border-2 font-bold transition focus-visible:outline-3 focus-visible:outline-navy ${
                  game.settings.lang === l.id ? "border-navy bg-navy text-cream" : "border-navy/15 bg-paper hover:border-navy/40"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </section>

        <section className="flex items-center justify-between gap-3 rounded-2xl bg-paper p-3">
          <span className="flex items-center gap-2 font-extrabold">
            {game.settings.sound ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}
            {t("settings.sound")}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={game.settings.sound}
            aria-label={t("settings.sound")}
            onClick={() => {
              const sound = !game.settings.sound;
              dispatch({ type: "SET_SOUND", sound });
              if (sound) playSound("tap");
            }}
            className={`relative h-8 w-14 rounded-full transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-navy ${
              game.settings.sound ? "bg-growth" : "bg-navy/20"
            }`}
          >
            <span
              className={`absolute top-1 size-6 rounded-full bg-white shadow transition-all ${game.settings.sound ? "start-7" : "start-1"}`}
            />
          </button>
        </section>

        <Button
          variant="soft"
          className="w-full"
          data-testid="replay-tour"
          onClick={() => {
            dispatch({ type: "SET_TUTORIAL", done: false });
            close();
            router.push("/");
          }}
        >
          <Compass className="size-4" /> {t("settings.replayTour")}
        </Button>

        <section className="rounded-2xl border-2 border-coral/30 bg-coral-light/50 p-4">
          {!confirming ? (
            <Button variant="soft" className="w-full text-coral" onClick={() => setConfirming(true)}>
              <RotateCcw className="size-4" /> {t("settings.reset")}
            </Button>
          ) : (
            <div className="flex flex-col gap-3">
              <p className="text-sm font-bold">{t("settings.resetConfirm")}</p>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="soft" onClick={() => setConfirming(false)}>
                  {t("settings.cancel")}
                </Button>
                <Button
                  variant="danger"
                  onClick={() => {
                    resetProgress();
                    close();
                  }}
                >
                  {t("settings.confirm")}
                </Button>
              </div>
            </div>
          )}
        </section>

        <p className="text-center text-xs font-semibold text-navy-soft">
          {t("settings.saved")} · {t("settings.version", { v: "0.1" })}
        </p>
      </div>
    </Modal>
  );
}
