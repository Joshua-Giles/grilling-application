"use client";

import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import type { JournalEntry } from "@/lib/types";

export function JournalStats({ entries }: { entries: JournalEntry[] }) {
  const { byMonth, topCuts, avgRating } = useMemo(() => {
    const months: Record<string, number> = {};
    const cutCounts: Record<string, number> = {};
    let ratingSum = 0;
    entries.forEach((e) => {
      const d = new Date(e.date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      months[key] = (months[key] ?? 0) + 1;
      cutCounts[e.cutName] = (cutCounts[e.cutName] ?? 0) + 1;
      ratingSum += e.rating;
    });
    const byMonth = Object.entries(months)
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .slice(-6)
      .map(([month, count]) => ({ month, count }));
    const topCuts = Object.entries(cutCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([name, count]) => ({ name, count }));
    const avgRating = entries.length ? ratingSum / entries.length : 0;
    return { byMonth, topCuts, avgRating };
  }, [entries]);

  if (entries.length === 0) return null;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2">
        <div className="card text-center">
          <div className="text-xs text-coal-500">Total cooks</div>
          <div className="text-2xl font-bold text-ember-400">{entries.length}</div>
        </div>
        <div className="card text-center">
          <div className="text-xs text-coal-500">Avg rating</div>
          <div className="text-2xl font-bold text-ember-400">{avgRating.toFixed(1)}</div>
        </div>
        <div className="card text-center">
          <div className="text-xs text-coal-500">Top cut</div>
          <div className="text-sm font-bold truncate">{topCuts[0]?.name ?? "—"}</div>
        </div>
      </div>

      {byMonth.length > 0 && (
        <div className="card">
          <h3 className="font-semibold text-sm mb-3">Cooks per month</h3>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byMonth}>
                <XAxis dataKey="month" stroke="#525252" fontSize={11} />
                <YAxis stroke="#525252" fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ background: "#171717", border: "1px solid #404040", borderRadius: 8 }}
                />
                <Bar dataKey="count" fill="#f97316" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {topCuts.length > 0 && (
        <div className="card">
          <h3 className="font-semibold text-sm mb-3">Most-grilled cuts</h3>
          <div className="space-y-2">
            {topCuts.map((c) => (
              <div key={c.name} className="flex items-center gap-3">
                <div className="flex-1 text-sm truncate">{c.name}</div>
                <div className="flex-1 h-2 bg-coal-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-ember-500"
                    style={{ width: `${(c.count / topCuts[0].count) * 100}%` }}
                  />
                </div>
                <div className="text-sm text-coal-500 w-6 text-right">{c.count}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
