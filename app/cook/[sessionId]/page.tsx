"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { ArrowLeft, BookPlus } from "lucide-react";
import { useTimers } from "@/store/timers";
import { TimerCard } from "@/components/TimerCard";
import { cn, formatLongDuration } from "@/lib/utils";
import Link from "next/link";

export default function CookPage() {
  const params = useParams<{ sessionId: string }>();
  const router = useRouter();
  const sessions = useTimers((s) => s.sessions);
  const hydrated = useTimers((s) => s.hydrated);
  const session = sessions.find((s) => s.id === params.sessionId);

  useEffect(() => {
    if (hydrated && !session) {
      router.replace("/");
    }
  }, [hydrated, session, router]);

  if (!session) {
    return (
      <div className="space-y-4">
        <Link href="/" className="text-ember-400 text-sm flex items-center gap-1">
          <ArrowLeft size={16} /> Home
        </Link>
        <div className="card text-coal-500">Loading session…</div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <button onClick={() => router.push("/")} className="flex items-center gap-1 text-ember-400 text-sm">
        <ArrowLeft size={16} /> Home
      </button>

      <TimerCard session={session} />

      <section className="card">
        <h2 className="font-semibold mb-3">Phases</h2>
        <ol className="space-y-2">
          {session.phases.map((p, i) => {
            const isCurrent = i === session.currentPhaseIndex && session.status !== "completed";
            const isDone = !!p.completedAt;
            return (
              <li
                key={i}
                className={cn(
                  "flex items-start gap-3 rounded-lg p-2",
                  isCurrent && "bg-coal-700",
                  isDone && "opacity-50"
                )}
              >
                <span
                  className={cn(
                    "w-6 h-6 rounded-full text-xs flex items-center justify-center shrink-0 mt-0.5",
                    isDone ? "bg-emerald-600 text-white" : isCurrent ? "bg-ember-500 text-coal-900" : "bg-coal-700"
                  )}
                >
                  {isDone ? "✓" : i + 1}
                </span>
                <div className="flex-1">
                  <div className="font-medium text-sm">{p.label}</div>
                  <div className="text-xs text-coal-500">{formatLongDuration(p.durationSec)}</div>
                  {p.note && <div className="text-xs text-coal-500 mt-0.5">{p.note}</div>}
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <Link
        href={`/journal/new?cutId=${session.cutId}&cutName=${encodeURIComponent(session.cutName)}&thickness=${encodeURIComponent(session.thickness)}${session.doneness ? `&doneness=${encodeURIComponent(session.doneness)}` : ""}`}
        className="btn-secondary w-full"
      >
        <BookPlus size={18} /> Log this cook in journal
      </Link>
    </div>
  );
}
