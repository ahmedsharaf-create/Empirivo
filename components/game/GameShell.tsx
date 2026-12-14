"use client";

import { useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useI18n, useSnapshot } from "@/lib/game/hooks";
import { BrandMark } from "@/components/ui/icons";
import { Hud } from "./Hud";
import { BottomNav, SideNav } from "./Navigation";
import { Toasts } from "./Toasts";
import { OfflineModal } from "./OfflineModal";
import { SettingsModal } from "./SettingsModal";
import { Tour } from "./Tour";
import { ScoreSync } from "@/components/rankings/ScoreSync";

function Splash() {
  return (
    <div className="grid min-h-dvh place-items-center p-6 text-center">
      <div className="animate-pop-in">
        <BrandMark className="mx-auto size-20 animate-bob" />
        <h1 className="mt-4 text-4xl font-extrabold tracking-tight">Empirivo</h1>
        <p className="font-semibold text-navy-soft">Build Your Empire.</p>
        <p className="mt-6 text-xs font-bold tracking-[0.3em] text-growth-dark">PLAY • LEARN • GROW</p>
      </div>
    </div>
  );
}

/**
 * The app frame: HUD, navigation, global popups. Screens are only rendered once the
 * save has been loaded on the client, so they can safely read game state.
 */
export function GameShell({ children }: { children: ReactNode }) {
  const snap = useSnapshot();
  const { t } = useI18n();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const pathname = usePathname();

  if (!snap) {
    return (
      <>
        <Splash />
        {/* Screens are gated with withGame() and render nothing until loaded. */}
        <div hidden>{children}</div>
      </>
    );
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[1500px]">
      <SideNav />
      <div className="flex min-w-0 flex-1 flex-col">
        <Hud onSettings={() => setSettingsOpen(true)} />
        <main className="flex-1 px-3 pb-28 pt-3 sm:px-5 lg:px-8 lg:pb-10" aria-label={t("app.name")}>
          {children}
        </main>
      </div>
      <BottomNav />
      <ScoreSync />
      <Toasts />
      <OfflineModal />
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      {/* New players get a guided tour of the Empire screen (after any offline popup). */}
      {!snap.game.tutorialDone && pathname === "/" && !snap.game.pendingOffline && !settingsOpen && <Tour />}
    </div>
  );
}
