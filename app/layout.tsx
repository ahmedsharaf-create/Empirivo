import type { Metadata, Viewport } from "next";
import { Baloo_Bhaijaan_2 } from "next/font/google";
import { GameShell } from "@/components/game/GameShell";
import "./globals.css";

// One rounded, playful typeface that covers both Latin and Arabic scripts.
const gameFont = Baloo_Bhaijaan_2({
  subsets: ["latin", "arabic"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-game",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Empirivo: Business Tycoon",
    template: "%s · Empirivo",
  },
  description: "Build Your Empire. An idle tycoon game where you run real businesses and learn how money works. PLAY • LEARN • GROW",
  applicationName: "Empirivo",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#152B35",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" dir="ltr" className={gameFont.variable} suppressHydrationWarning>
      <body className="min-h-dvh font-sans antialiased">
        <GameShell>{children}</GameShell>
      </body>
    </html>
  );
}
