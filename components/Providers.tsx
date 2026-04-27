"use client";

import { useEffect } from "react";
import { useSettings } from "@/store/settings";
import { useTimers } from "@/store/timers";

/**
 * Hydrates client-side stores once after mount, applies theme/sun-mode classes,
 * and runs a 1Hz tick to drive timer alerts.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  const hydrateSettings = useSettings((s) => s.hydrate);
  const hydrateTimers = useTimers((s) => s.hydrate);
  const tick = useTimers((s) => s.tick);
  const settings = useSettings((s) => s.settings);
  const settingsHydrated = useSettings((s) => s.hydrated);

  useEffect(() => {
    hydrateSettings();
    hydrateTimers();
  }, [hydrateSettings, hydrateTimers]);

  useEffect(() => {
    if (!settingsHydrated) return;
    const root = document.documentElement;
    root.classList.toggle("light", settings.theme === "light");
    root.classList.toggle("sun-mode", settings.sunMode);
  }, [settings.theme, settings.sunMode, settingsHydrated]);

  useEffect(() => {
    const id = window.setInterval(() => tick(settings.sound), 1000);
    return () => window.clearInterval(id);
  }, [tick, settings.sound]);

  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  return <>{children}</>;
}
