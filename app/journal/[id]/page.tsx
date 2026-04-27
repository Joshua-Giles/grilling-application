"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { JournalEntryForm } from "@/components/JournalEntryForm";
import { getEntry } from "@/lib/journal";
import type { JournalEntry } from "@/lib/types";

export default function JournalDetailPage() {
  const params = useParams<{ id: string }>();
  const [entry, setEntry] = useState<JournalEntry | null | undefined>(undefined);

  useEffect(() => {
    setEntry(getEntry(params.id) ?? null);
  }, [params.id]);

  return (
    <div className="space-y-4">
      <Link href="/journal" className="text-ember-400 text-sm flex items-center gap-1">
        <ArrowLeft size={16} /> Journal
      </Link>
      <h1 className="text-2xl font-bold">Edit Entry</h1>
      {entry === undefined && <div className="card text-coal-500">Loading…</div>}
      {entry === null && <div className="card text-coal-500">Entry not found.</div>}
      {entry && <JournalEntryForm initial={entry} />}
    </div>
  );
}
