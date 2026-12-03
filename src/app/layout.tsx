import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import { DesktopNav } from "@/components/shell/DesktopNav";
import { ExpertDialogProvider } from "@/components/shell/ExpertDialog";
import { Footer } from "@/components/shell/Footer";
import { TabBar } from "@/components/shell/TabBar";
import { FlowProvider } from "@/state/FlowProvider";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { AccountSync } from "@/components/account/AccountSync";
import "./globals.css";
import "./print.css";

const schibsted = Schibsted_Grotesk({
  variable: "--font-schibsted",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FairRent – Ist deine Miete fair?",
  description: "Für Mietende in der Schweiz: Miete vergleichen, Mietvertrag prüfen und eine zu hohe Anfangsmiete anfechten.",
};

export const viewport: Viewport = { themeColor: "#f7f4ec" };

export default function RootLayout({ children }: {
  children: React.ReactNode;
}) {
  return (
    <html lang="de-CH" className={schibsted.variable}>
      {/* Bottom padding below lg keeps content and footer clear of the fixed tab bar (60 px + safe area). */}
      <body className="flex min-h-screen flex-col pb-[calc(76px+env(safe-area-inset-bottom))] lg:pb-0">
        <MotionProvider>
          <FlowProvider>
            <AccountSync />
            <ExpertDialogProvider>
              <DesktopNav />
              <main className="flex-1">{children}</main>
              <Footer />
              <TabBar />
            </ExpertDialogProvider>
          </FlowProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
