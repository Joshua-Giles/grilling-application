"use client";

import { useEffect, useState } from "react";
import { Pause, Play, SkipForward, X, CheckCircle2 } from "lucide-react";
import { useTimers, remainingInPhase } from "@/store/timers";
import type { CookSession } from "@/lib/types";
import { formatLongDuration, cn } from "@/lib/utils";

export function TimerCard({ session }: { session: CookSession }) {
  const pause = useTimers((s) => s.pauseSession);
  const resume = useTimers((s) => s.resumeSession);
  const cancel = useTimers((s) => s.cancelSession);
  const advance = useTimers((s) => s.advancePhase);
  const remove = useTimers((s) => s.removeSession);

  const [, setNow] = useState(0);
  useEffect(() => {
    if (session.status !== "running") return;
    const id = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(id);
  }, [session.status]);

  const phase = session.phases[session.currentPhaseIndex];
  const remaining = remainingInPhase(session);
  const total = phase?.durationSec ?? 0;
  const pct = total > 0 ? Math.min(100, ((total - remaining) / total) * 100) : 100;

  const isDone = session.status === "completed";
  const isCancelled = session.status === "cancelled";
  const isPaused = session.status === "paused";

  return (
    <div className={cn("card", isDone && "border-emerald-600", isPaused && "opacity-80")}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs text-coal-500">
            {session.thickness} · {session.grillType}
            {session.doneness ? ` · ${session.doneness}` : ""}
          </div>
          <h3 className="text-lg font-semibold truncate">{session.cutName}</h3>
        </div>
        <div className="text-right">
          <div className="text-[10px] uppercase tracking-wide text-coal-500">
            Phase {Math.min(session.currentPhaseIndex + 1, session.phases.length)} / {session.phases.length}
          </div>
          <div
            className={cn(
              "font-mono text-3xl tabular-nums",
              isDone ? "text-emerald-400" : "text-ember-400"
            )}
          >
            {isDone ? "DONE" : isCancelled ? "—" : formatLongDuration(remaining)}
          </div>
        </div>
      </div>

      {!isDone && !isCancelled && (
        <>
          <div className="mt-3 text-sm font-medium">{phase?.label}</div>
          {phase?.note && <p className="text-xs text-coal-500 mt-1">{phase.note}</p>}
          <div className="h-2 bg-coal-700 rounded-full mt-3 overflow-hidden">
            <div
              className={cn(
                "h-full transition-all",
                isPaused ? "bg-coal-500" : "bg-ember-500 animate-pulse-ember"
              )}
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="flex gap-2 mt-4">
            {isPaused ? (
              <button className="btn-primary flex-1" onClick={() => resume(session.id)}>
                <Play size={18} /> Resume
              </button>
            ) : (
              <button className="btn-secondary flex-1" onClick={() => pause(session.id)}>
                <Pause size={18} /> Pause
              </button>
            )}
            <button className="btn-secondary" onClick={() => advance(session.id)} aria-label="Skip phase">
              <SkipForward size={18} />
            </button>
            <button className="btn-danger" onClick={() => cancel(session.id)} aria-label="Cancel">
              <X size={18} />
            </button>
          </div>
        </>
      )}

      {isDone && (
        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-emerald-400">
            <CheckCircle2 size={20} />
            <span className="text-sm font-medium">Cook complete — eat up!</span>
          </div>
          <button className="btn-secondary" onClick={() => remove(session.id)}>Dismiss</button>
        </div>
      )}

      {isCancelled && (
        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="text-sm text-coal-500">Cancelled</span>
          <button className="btn-secondary" onClick={() => remove(session.id)}>Dismiss</button>
        </div>
      )}
    </div>
  );
}
