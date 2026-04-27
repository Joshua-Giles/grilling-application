"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { listEntries } from "@/lib/journal";
import { JournalStats } from "@/components/JournalStats";
import type { JournalEntry } from "@/lib/types";

export default function JournalPage() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  useEffect(() => {
    setEntries(listEntries());
  }, []);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Cook Journal</h1>
        <Link href="/journal/new" className="btn-primary py-2 px-3 min-h-0">
          <Plus size={16} /> New
        </Link>
      </div>

      <JournalStats entries={entries} />

      <div className="space-y-2">
        {entries.length === 0 ? (
          <div className="card text-center text-coal-500 cursor-default select-none">
            No entries yet. Log your first cook!
          </div>
        ) : (
          entries.map((e) => (
            <Link
              key={e.id}
              href={`/journal/${e.id}`}
              className="card flex items-center gap-3 hover:border-ember-500"
            >
              {e.photoDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={e.photoDataUrl} alt="" className="w-14 h-14 rounded-lg object-cover" />
              ) : (
                <div className="w-14 h-14 rounded-lg bg-coal-700" />
              )}
              <div className="flex-1 min-w-0">
                <div className="font-medium truncate">{e.cutName}</div>
                <div className="text-xs text-coal-500">
                  {new Date(e.date).toLocaleDateString()} · {e.thickness}
                  {e.donenessTarget ? ` · ${e.donenessTarget}` : ""}
                </div>
                <div className="text-sm text-ember-400">{"★".repeat(e.rating)}</div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
