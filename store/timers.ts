"use client";

import { create } from "zustand";
import type { CookPhase, CookSession, GrillType } from "@/lib/types";
import { uid } from "@/lib/utils";
import { StorageKeys, readJSON, writeJSON } from "@/lib/storage";
import { beep, vibrate, requestWakeLock, releaseWakeLock } from "@/lib/alerts";

type State = {
  sessions: CookSession[];
  hydrated: boolean;
};

type Actions = {
  hydrate: () => void;
  startSession: (input: {
    cutId: string;
    cutName: string;
    thickness: string;
    doneness?: string;
    grillType: GrillType;
    phases: CookPhase[];
  }) => CookSession;
  pauseSession: (id: string) => void;
  resumeSession: (id: string) => void;
  cancelSession: (id: string) => void;
  advancePhase: (id: string) => void;
  removeSession: (id: string) => void;
  /** Recompute and emit alerts for any session whose current phase has elapsed. */
  tick: (soundEnabled: boolean) => void;
};

function persist(sessions: CookSession[]) {
  writeJSON(StorageKeys.sessions, sessions);
}

/** Returns the elapsed seconds in the active phase, accounting for pauses. */
export function elapsedInPhase(s: CookSession, now: number = Date.now()): number {
  const phase = s.phases[s.currentPhaseIndex];
  if (!phase || !phase.startedAt) return 0;
  const end = s.status === "paused" && s.pausedAt ? s.pausedAt : now;
  return Math.max(0, Math.floor((end - phase.startedAt) / 1000));
}

export function remainingInPhase(s: CookSession, now: number = Date.now()): number {
  const phase = s.phases[s.currentPhaseIndex];
  if (!phase) return 0;
  return Math.max(0, phase.durationSec - elapsedInPhase(s, now));
}

export const useTimers = create<State & Actions>((set, get) => ({
  sessions: [],
  hydrated: false,

  hydrate: () => {
    const sessions = readJSON<CookSession[]>(StorageKeys.sessions, []);
    set({ sessions, hydrated: true });
    if (sessions.some((s) => s.status === "running")) {
      void requestWakeLock();
    }
  },

  startSession: ({ cutId, cutName, thickness, doneness, grillType, phases }) => {
    const now = Date.now();
    const seeded: CookPhase[] = phases.map((p, i) => ({
      ...p,
      startedAt: i === 0 ? now : undefined,
      completedAt: undefined,
    }));
    const session: CookSession = {
      id: uid(),
      cutId,
      cutName,
      startedAt: now,
      thickness,
      doneness,
      grillType,
      phases: seeded,
      currentPhaseIndex: 0,
      status: "running",
      totalPausedMs: 0,
    };
    const next = [session, ...get().sessions];
    set({ sessions: next });
    persist(next);
    void requestWakeLock();
    return session;
  },

  pauseSession: (id) => {
    const now = Date.now();
    const next = get().sessions.map((s) => {
      if (s.id !== id || s.status !== "running") return s;
      return { ...s, status: "paused" as const, pausedAt: now };
    });
    set({ sessions: next });
    persist(next);
  },

  resumeSession: (id) => {
    const now = Date.now();
    const next = get().sessions.map((s) => {
      if (s.id !== id || s.status !== "paused" || !s.pausedAt) return s;
      const pausedDelta = now - s.pausedAt;
      const phase = s.phases[s.currentPhaseIndex];
      const updatedPhases = s.phases.map((p, i) =>
        i === s.currentPhaseIndex && p.startedAt
          ? { ...p, startedAt: p.startedAt + pausedDelta }
          : p
      );
      void phase;
      return {
        ...s,
        status: "running" as const,
        pausedAt: undefined,
        totalPausedMs: s.totalPausedMs + pausedDelta,
        phases: updatedPhases,
      };
    });
    set({ sessions: next });
    persist(next);
    void requestWakeLock();
  },

  cancelSession: (id) => {
    const next = get().sessions.map((s) =>
      s.id === id ? { ...s, status: "cancelled" as const } : s
    );
    set({ sessions: next });
    persist(next);
    if (!next.some((s) => s.status === "running")) {
      void releaseWakeLock();
    }
  },

  advancePhase: (id) => {
    const now = Date.now();
    const next = get().sessions.map((s) => {
      if (s.id !== id) return s;
      const isLast = s.currentPhaseIndex >= s.phases.length - 1;
      const phases = s.phases.map((p, i) =>
        i === s.currentPhaseIndex ? { ...p, completedAt: now } : p
      );
      if (isLast) {
        return { ...s, phases, status: "completed" as const };
      }
      const nextIdx = s.currentPhaseIndex + 1;
      phases[nextIdx] = { ...phases[nextIdx], startedAt: now };
      return { ...s, phases, currentPhaseIndex: nextIdx };
    });
    set({ sessions: next });
    persist(next);
    if (!next.some((s) => s.status === "running")) {
      void releaseWakeLock();
    }
  },

  removeSession: (id) => {
    const next = get().sessions.filter((s) => s.id !== id);
    set({ sessions: next });
    persist(next);
  },

  tick: (soundEnabled) => {
    const now = Date.now();
    let mutated = false;
    const next = get().sessions.map((s) => {
      if (s.status !== "running") return s;
      const remaining = remainingInPhase(s, now);
      if (remaining > 0) return s;
      // phase elapsed — auto-advance and alert
      mutated = true;
      beep(soundEnabled);
      vibrate([300, 120, 300]);
      const isLast = s.currentPhaseIndex >= s.phases.length - 1;
      const phases = s.phases.map((p, i) =>
        i === s.currentPhaseIndex ? { ...p, completedAt: now } : p
      );
      if (isLast) {
        return { ...s, phases, status: "completed" as const };
      }
      const nextIdx = s.currentPhaseIndex + 1;
      phases[nextIdx] = { ...phases[nextIdx], startedAt: now };
      return { ...s, phases, currentPhaseIndex: nextIdx };
    });
    if (mutated) {
      set({ sessions: next });
      persist(next);
      if (!next.some((s) => s.status === "running")) {
        void releaseWakeLock();
      }
    }
  },
}));
