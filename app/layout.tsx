import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { BottomNav } from "@/components/BottomNav";

export const metadata: Metadata = {
  title: "Grill Master Companion",
  description:
    "Your pocket grilling sous-chef: cook plans, multi-timers, doneness temps, and a personal cook journal.",
  applicationName: "Grill Master Companion",
  appleWebApp: { capable: true, title: "Grill Master", statusBarStyle: "black-translucent" },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <main className="min-h-screen pb-24 max-w-2xl mx-auto px-4 pt-6">
            {children}
          </main>
          <BottomNav />
        </Providers>
      </body>
    </html>
  );
}
