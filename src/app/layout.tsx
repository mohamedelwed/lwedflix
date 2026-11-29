import type { Metadata } from "next";
import { Doto, Geist, Geist_Mono, Inter_Tight } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import DockBar from "@/components/DockBar";
import AppShell from "@/components/app/AppShell";
import { AuthProvider } from "@/components/AuthProvider";
import { WatchlistProvider } from "@/components/WatchlistProvider";

import FirstRunAppearance from "@/components/appearance/FirstRunAppearance";
import GamepadNavigation from "@/components/GamepadNavigation";
import { BOOT_SCRIPT } from "@/lib/bootScript";
import MotionSettings from "@/components/MotionSettings";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// The Metro design's type (globals.css, [data-theme="metro"]): Inter Tight
// for the interface, Doto's dot matrix for numbers, codes and the wordmark.
const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
});

const doto = Doto({
  variable: "--font-doto",
  subsets: ["latin"],
  weight: ["500", "700", "900"],
});

// The window title is fixed to "Lwedflix" by electron/main.js; page titles
// still matter for history entries and dev in a browser.
export const metadata: Metadata = {
  title: {
    default: "Lwedflix",
    template: "%s · Lwedflix",
  },
  description: "Movies, shows and anime, with watch parties.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${interTight.variable} ${doto.variable} h-full antialiased dark`}
      // The appearance script below sets data-theme and --accent before
      // hydration, which React would otherwise flag as a mismatch.
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col font-sans bg-background text-foreground">
        {/* The chosen design and accent, and whether animations are off,
            before the first paint. */}
        <Script id="appearance" strategy="beforeInteractive">
          {BOOT_SCRIPT}
        </Script>
        <FirstRunAppearance />
        <GamepadNavigation />
        <MotionSettings>
        <AuthProvider>
          <WatchlistProvider>
            <AppShell>{children}</AppShell>
            {/* Floating friends-watching dock. Renders nothing when signed
                out or when nobody is watching, so it never occupies a
                corner of every page for no reason. */}
            <DockBar />
          </WatchlistProvider>
        </AuthProvider>
        </MotionSettings>
      </body>
    </html>
  );
}
