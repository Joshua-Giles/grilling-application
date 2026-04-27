"use client";

import Link from "next/link";
import { Flame, Plus, BookOpen } from "lucide-react";
import { useTimers } from "@/store/timers";
import { TimerCard } from "@/components/TimerCard";
import { useEffect, useState } from "react";
import { listEntries } from "@/lib/journal";
import type { JournalEntry } from "@/lib/types";

export default function HomePage() {
  const sessions = useTimers((s) => s.sessions);
  const hydrated = useTimers((s) => s.hydrated);
  const [recent, setRecent] = useState<JournalEntry[]>([]);

  useEffect(() => {
    if (hydrated) setRecent(listEntries().slice(0, 3));
  }, [hydrated]);

  const active = sessions.filter((s) => s.status === "running" || s.status === "paused");
  const finished = sessions.filter((s) => s.status === "completed" || s.status === "cancelled");

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Flame className="text-ember-500" /> Grill Master
          </h1>
          <p className="text-coal-500 text-sm">Your pocket sous-chef.</p>
        </div>
      </header>

      <Link href="/cuts" className="btn-primary w-full text-lg">
        <Plus size={22} /> Start a Cook
      </Link>

      {hydrated && active.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Active</h2>
          {active.map((s) => (
            <TimerCard key={s.id} session={s} />
          ))}
        </section>
      )}

      {hydrated && finished.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Recently finished</h2>
          {finished.map((s) => (
            <TimerCard key={s.id} session={s} />
          ))}
        </section>
      )}

      {hydrated && active.length === 0 && finished.length === 0 && (
        <div className="card text-center text-coal-500 cursor-default select-none">
          <p>No active cooks. Pick a cut to get started.</p>
        </div>
      )}

      {recent.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <BookOpen size={18} /> Recent journal
            </h2>
            <Link href="/journal" className="text-sm text-ember-400">View all</Link>
          </div>
          <div className="space-y-2">
            {recent.map((e) => (
              <Link key={e.id} href={`/journal/${e.id}`} className="card flex items-center gap-3 hover:border-ember-500">
                {e.photoDataUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={e.photoDataUrl} alt="" className="w-12 h-12 rounded-lg object-cover" />
                ) : (
                  <div className="w-12 h-12 rounded-lg bg-coal-700" />
                )}
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{e.cutName}</div>
                  <div className="text-xs text-coal-500">
                    {new Date(e.date).toLocaleDateString()} · {"★".repeat(e.rating)}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
