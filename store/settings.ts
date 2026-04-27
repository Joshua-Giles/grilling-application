"use client";

import { create } from "zustand";
import type { Settings } from "@/lib/types";
import { StorageKeys, readJSON, writeJSON } from "@/lib/storage";

const DEFAULT: Settings = {
  units: "F",
  sound: true,
  sunMode: false,
  theme: "dark",
};

type State = {
  settings: Settings;
  hydrated: boolean;
  hydrate: () => void;
  update: (patch: Partial<Settings>) => void;
};

export const useSettings = create<State>((set, get) => ({
  settings: DEFAULT,
  hydrated: false,
  hydrate: () => {
    const s = readJSON<Settings>(StorageKeys.settings, DEFAULT);
    set({ settings: { ...DEFAULT, ...s }, hydrated: true });
  },
  update: (patch) => {
    const next = { ...get().settings, ...patch };
    set({ settings: next });
    writeJSON(StorageKeys.settings, next);
  },
}));
