"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { JournalEntryForm } from "@/components/JournalEntryForm";

export default function NewJournalPage() {
  const params = useSearchParams();
  const initial = {
    cutId: params.get("cutId") ?? undefined,
    cutName: params.get("cutName") ?? undefined,
    thickness: params.get("thickness") ?? undefined,
    donenessTarget: params.get("doneness") ?? undefined,
  };

  return (
    <div className="space-y-4">
      <Link href="/journal" className="text-ember-400 text-sm flex items-center gap-1">
        <ArrowLeft size={16} /> Journal
      </Link>
      <h1 className="text-2xl font-bold">New Entry</h1>
      <JournalEntryForm initial={initial} />
    </div>
  );
}
