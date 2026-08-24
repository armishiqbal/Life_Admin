import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/navbar";

export const metadata: Metadata = {
  title: "LifeAdmin — Autonomous Sovereign Autopilot",
  description: "Autonomous life administration on trusted autopilot. AI-powered multimodal document parsing, zero-trust human-in-the-loop settlements, and 10-day proactive alerts.",
};

export default function RootLayout({
  children,
}: ReadencodedRootLayoutProps<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="bg-warm-canvas text-ink-stone min-h-screen selection:bg-amber-pulse/40 selection:text-charcoal relative antialiased">
        
        {/* Persistent Top Navigation Bar */}
        <Navbar />

        {/* Main Content Area (Max-width 1280px) */}
        <main className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">
          {children}
        </main>

        {/* Stable Audio Paper Footer */}
        <footer className="border-t border-hairline mt-20 py-10 text-xs text-ash bg-warm-canvas">
          <div className="max-w-[1280px] mx-auto px-4 flex items-center justify-between flex-wrap gap-4">
            <span className="font-bold text-[11px] text-charcoal">
              LIFEADMIN AUTOPILOT • SOVEREIGN LIFE ADMINISTRATION
            </span>
            <span className="text-ash">
              Zero-Trust Human Authorization • Sunlit Warm Paper Studio
            </span>
          </div>
        </footer>

      </body>
    </html>
  );
}
type ReadencodedRootLayoutProps<T> = T;
