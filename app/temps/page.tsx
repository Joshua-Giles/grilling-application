"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { CUTS, CATEGORY_LABELS } from "@/lib/cuts";
import { useSettings } from "@/store/settings";
import { formatTemp } from "@/lib/temps";
import type { CutCategory } from "@/lib/types";

export default function TempsPage() {
  const [q, setQ] = useState("");
  const units = useSettings((s) => s.settings.units);

  const grouped = useMemo(() => {
    const filtered = CUTS.filter((c) => {
      if (c.usdaSafeTempF === 0) return false;
      if (!q) return true;
      return c.name.toLowerCase().includes(q.toLowerCase());
    });
    const map: Record<string, typeof CUTS> = {};
    filtered.forEach((c) => {
      const key = c.category;
      if (!map[key]) map[key] = [];
      map[key].push(c);
    });
    return map;
  }, [q]);

  const order: CutCategory[] = ["beef", "pork", "poultry", "seafood", "veg"];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Doneness Temps</h1>
      <p className="text-sm text-coal-500">
        USDA-safe internal temperatures + doneness ranges. Pull ~5°F under target — carryover finishes the cook.
      </p>

      <div className="relative">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-coal-500" />
        <input
          className="input pl-10"
          placeholder="Search..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      {order.map((cat) =>
        grouped[cat] && grouped[cat].length > 0 ? (
          <section key={cat} className="space-y-2">
            <h2 className="font-semibold text-coal-500 uppercase text-xs tracking-wider">
              {CATEGORY_LABELS[cat]}
            </h2>
            {grouped[cat].map((cut) => (
              <div key={cut.id} className="card">
                <div className="flex items-center justify-between gap-3">
                  <div className="font-semibold">{cut.name}</div>
                  <span className="chip">USDA {formatTemp(cut.usdaSafeTempF, units)}</span>
                </div>
                {cut.donenessLevels && cut.donenessLevels.length > 0 && (
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {cut.donenessLevels.map((d) => (
                      <div
                        key={d.label}
                        className="flex items-center justify-between rounded-lg bg-coal-700 px-3 py-2 text-sm"
                      >
                        <span>{d.label}</span>
                        <span className="font-mono text-ember-400">{formatTemp(d.tempF, units)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </section>
        ) : null
      )}
    </div>
  );
}
