import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { DesktopNav } from "@/components/shell/DesktopNav";
import { ExpertDialogProvider } from "@/components/shell/ExpertDialog";
import { Footer } from "@/components/shell/Footer";
import { TabBar } from "@/components/shell/TabBar";
import { FlowProvider } from "@/state/FlowProvider";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { AccountSync } from "@/components/account/AccountSync";
import { NavHistory } from "@/components/BackLink";
import "./globals.css";
import "./print.css";

export const metadata: Metadata = {
  title: "FairRent – Ist deine Miete fair?",
  description: "Für Mietende in der Schweiz: Miete vergleichen, Mietvertrag prüfen und eine zu hohe Anfangsmiete anfechten.",
};

// TeX Gyre Heros: a free Helvetica (GUST Font License, ./fonts), so Windows shows Helvetica instead of Arial.
// Two cuts only: 500 and lighter use the regular, 600 and heavier the bold.
const heros = localFont({
  src: [
    { path: "./fonts/texgyreheros-regular.woff2", weight: "100 500", style: "normal" },
    { path: "./fonts/texgyreheros-bold.woff2", weight: "600 900", style: "normal" },
  ],
  variable: "--font-heros",
  display: "swap",
  fallback: ["Helvetica Neue", "Helvetica", "Arial", "sans-serif"],
});

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: {
  children: React.ReactNode;
}) {
  return (
    <html lang="de-CH" className={heros.variable}>
      <head>
        {/* Phones switch pages instantly: iOS Safari ignored our view-transition styles and blended both pages.
            Without the API React commits without a transition, as in browsers that lack it. */}
        <script dangerouslySetInnerHTML={{ __html: `if(matchMedia("(max-width:1023px)").matches)document.startViewTransition=undefined` }} />
      </head>
      {/* Bottom padding below lg keeps content and footer clear of the fixed tab bar (60 px + safe area). */}
      <body className="flex min-h-screen flex-col pb-[calc(76px+env(safe-area-inset-bottom))] lg:pb-0">
        {/* First stop for keyboard users: past header and navigation straight to the page. */}
        <a href="#inhalt" className="sr-only z-50 rounded-full bg-ink px-5 py-3 font-semibold text-paper focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
          Zum Inhalt springen
        </a>
        <MotionProvider>
          <FlowProvider>
            <AccountSync />
            <NavHistory />
            <ExpertDialogProvider>
              <DesktopNav />
              <main id="inhalt" tabIndex={-1} className="flex-1 outline-none">{children}</main>
              <Footer />
              <TabBar />
            </ExpertDialogProvider>
          </FlowProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
