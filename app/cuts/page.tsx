"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { CUTS, CATEGORY_LABELS, searchCuts } from "@/lib/cuts";
import { CutCard } from "@/components/CutCard";
import type { CutCategory } from "@/lib/types";
import { cn } from "@/lib/utils";

const CATS: (CutCategory | "all")[] = ["all", "beef", "pork", "poultry", "seafood", "veg"];

export default function CutsPage() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<CutCategory | "all">("all");

  const results = useMemo(
    () => searchCuts(q, cat === "all" ? undefined : cat),
    [q, cat]
  );

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Cuts</h1>

      <div className="relative">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-coal-500" />
        <input
          className="input pl-10"
          placeholder="Search cuts, descriptions..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4">
        {CATS.map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={cn("shrink-0", cat === c ? "chip-active" : "chip")}
          >
            {c === "all" ? "All" : CATEGORY_LABELS[c]}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {results.length === 0 ? (
          <div className="card text-center text-coal-500">No cuts match.</div>
        ) : (
          results.map((cut) => <CutCard key={cut.id} cut={cut} />)
        )}
        <p className="text-xs text-coal-500 text-center pt-2">
          {results.length} of {CUTS.length} cuts
        </p>
      </div>
    </div>
  );
}
