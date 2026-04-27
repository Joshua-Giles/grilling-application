"use client";

import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowLeft, Flame } from "lucide-react";
import Link from "next/link";
import { getCut } from "@/lib/cuts";
import { buildCookPlan, totalPlanSeconds } from "@/lib/cookPlan";
import { useTimers } from "@/store/timers";
import { useSettings } from "@/store/settings";
import { formatLongDuration, cn } from "@/lib/utils";
import { formatTemp } from "@/lib/temps";
import type { GrillType } from "@/lib/types";

export default function CutDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const cut = getCut(params.id);
  const startSession = useTimers((s) => s.startSession);
  const units = useSettings((s) => s.settings.units);

  const [thickness, setThickness] = useState(cut?.thicknessOptions[0]?.label ?? "");
  const [doneness, setDoneness] = useState(
    cut?.donenessLevels?.[Math.floor((cut?.donenessLevels?.length ?? 1) / 2)]?.label
  );
  const [grillType, setGrillType] = useState<GrillType>("charcoal");

  const plan = useMemo(() => {
    if (!cut) return [];
    return buildCookPlan(cut, thickness, grillType, doneness);
  }, [cut, thickness, grillType, doneness]);

  if (!cut) {
    return (
      <div className="space-y-4">
        <Link href="/cuts" className="text-ember-400">← Back</Link>
        <div className="card">Cut not found.</div>
      </div>
    );
  }

  const onStart = () => {
    const session = startSession({
      cutId: cut.id,
      cutName: cut.name,
      thickness,
      doneness,
      grillType,
      phases: plan,
    });
    router.push(`/cook/${session.id}`);
  };

  const grillTypes: { value: GrillType; label: string }[] = [
    { value: "charcoal", label: "Charcoal" },
    { value: "gas", label: "Gas" },
    { value: "pellet", label: "Pellet/Smoker" },
  ];

  const grillNote = cut.grillTypeNotes[grillType];

  return (
    <div className="space-y-5">
      <button onClick={() => router.back()} className="flex items-center gap-1 text-ember-400 text-sm">
        <ArrowLeft size={16} /> Back
      </button>

      <header>
        <div className="text-xs uppercase tracking-wider text-coal-500">{cut.category}</div>
        <h1 className="text-2xl font-bold">{cut.name}</h1>
        <p className="text-coal-500 text-sm mt-1">{cut.description}</p>
      </header>

      {cut.usdaSafeTempF > 0 && (
        <div className="card">
          <div className="text-xs text-coal-500 uppercase tracking-wide">USDA safe internal</div>
          <div className="text-2xl font-bold text-ember-400">{formatTemp(cut.usdaSafeTempF, units)}</div>
        </div>
      )}

      <section>
        <div className="label">Thickness</div>
        <div className="flex gap-2 flex-wrap">
          {cut.thicknessOptions.map((t) => (
            <button
              key={t.label}
              onClick={() => setThickness(t.label)}
              className={cn(thickness === t.label ? "chip-active" : "chip")}
            >
              {t.label}
            </button>
          ))}
        </div>
      </section>

      {cut.donenessLevels && cut.donenessLevels.length > 0 && (
        <section>
          <div className="label">Doneness</div>
          <div className="flex gap-2 flex-wrap">
            {cut.donenessLevels.map((d) => (
              <button
                key={d.label}
                onClick={() => setDoneness(d.label)}
                className={cn(doneness === d.label ? "chip-active" : "chip")}
              >
                {d.label} · {formatTemp(d.tempF, units)}
              </button>
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="label">Grill type</div>
        <div className="flex gap-2 flex-wrap">
          {grillTypes.map((g) => (
            <button
              key={g.value}
              onClick={() => setGrillType(g.value)}
              className={cn(grillType === g.value ? "chip-active" : "chip")}
            >
              {g.label}
            </button>
          ))}
        </div>
        {grillNote && <p className="text-xs text-coal-500 mt-2">{grillNote}</p>}
      </section>

      <section className="card">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Cook plan</h2>
          <span className="text-sm text-coal-500">~{formatLongDuration(totalPlanSeconds(plan))}</span>
        </div>
        <ol className="mt-3 space-y-2">
          {plan.map((p, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-coal-700 text-xs flex items-center justify-center shrink-0 mt-0.5">
                {i + 1}
              </span>
              <div className="flex-1">
                <div className="font-medium text-sm">{p.label}</div>
                <div className="text-xs text-coal-500">{formatLongDuration(p.durationSec)}</div>
                {p.note && <div className="text-xs text-coal-500 mt-0.5">{p.note}</div>}
              </div>
            </li>
          ))}
        </ol>
      </section>

      {cut.tips.length > 0 && (
        <section className="card">
          <h2 className="font-semibold mb-2">Tips</h2>
          <ul className="space-y-1 text-sm text-coal-500 list-disc list-inside">
            {cut.tips.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
        </section>
      )}

      <button onClick={onStart} className="btn-primary w-full text-lg sticky bottom-24">
        <Flame size={20} /> Start Cook
      </button>
    </div>
  );
}
