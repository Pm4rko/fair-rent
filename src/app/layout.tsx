import type { Metadata } from "next";
import { Geist_Mono, Schibsted_Grotesk } from "next/font/google";
import { DesktopNav } from "@/components/shell/DesktopNav";
import { ExpertDialogProvider } from "@/components/shell/ExpertDialog";
import { Footer } from "@/components/shell/Footer";
import { TabBar } from "@/components/shell/TabBar";
import { FlowProvider } from "@/state/FlowProvider";
import "./globals.css";
import "./print.css";

const schibsted = Schibsted_Grotesk({
  variable: "--font-schibsted",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FairRent – Ist deine Miete fair?",
};

export default function RootLayout({ children }: {
  children: React.ReactNode;
}) {
  return (
    <html lang="de-CH" className={`${schibsted.variable} ${geistMono.variable}`}>
      {/* Bottom padding below lg keeps content and footer clear of the fixed tab bar (60 px + safe area). */}
      <body className="flex min-h-screen flex-col pb-[calc(76px+env(safe-area-inset-bottom))] lg:pb-0">
        <FlowProvider>
          <ExpertDialogProvider>
            <DesktopNav />
            <main className="flex-1">{children}</main>
            <Footer />
            <TabBar />
          </ExpertDialogProvider>
        </FlowProvider>
      </body>
    </html>
  );
}
