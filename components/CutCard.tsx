"use client";

import Link from "next/link";
import { Beef, Drumstick, Fish, Leaf, Ham } from "lucide-react";
import type { Cut, CutCategory } from "@/lib/types";
import { useSettings } from "@/store/settings";
import { formatTemp } from "@/lib/temps";

const ICONS: Record<CutCategory, typeof Beef> = {
  beef: Beef,
  pork: Ham,
  poultry: Drumstick,
  seafood: Fish,
  veg: Leaf,
};

export function CutCard({ cut }: { cut: Cut }) {
  const Icon = ICONS[cut.category];
  const units = useSettings((s) => s.settings.units);
  return (
    <Link href={`/cuts/${cut.id}`} className="card flex items-center gap-4 hover:border-ember-500 transition">
      <div className="w-12 h-12 rounded-xl bg-coal-700 flex items-center justify-center text-ember-400 shrink-0">
        <Icon size={24} />
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="font-semibold truncate">{cut.name}</h3>
        <p className="text-xs text-coal-500 truncate">{cut.description}</p>
      </div>
      {cut.usdaSafeTempF > 0 && (
        <span className="chip shrink-0">{formatTemp(cut.usdaSafeTempF, units)}</span>
      )}
    </Link>
  );
}
