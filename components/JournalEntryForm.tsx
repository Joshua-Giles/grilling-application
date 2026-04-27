"use client";

import { useState } from "react";
import { Camera, Save, Trash2, Star } from "lucide-react";
import { useRouter } from "next/navigation";
import { CUTS } from "@/lib/cuts";
import { uid, cn } from "@/lib/utils";
import { upsertEntry, deleteEntry, fileToCompressedDataUrl } from "@/lib/journal";
import type { JournalEntry } from "@/lib/types";

export function JournalEntryForm({ initial }: { initial?: Partial<JournalEntry> }) {
  const router = useRouter();
  const [cutId, setCutId] = useState(initial?.cutId ?? CUTS[0].id);
  const [cutName, setCutName] = useState(initial?.cutName ?? CUTS[0].name);
  const [thickness, setThickness] = useState(initial?.thickness ?? "");
  const [donenessTarget, setDonenessTarget] = useState(initial?.donenessTarget ?? "");
  const [pulledTempF, setPulledTempF] = useState<string>(
    initial?.pulledTempF !== undefined ? String(initial.pulledTempF) : ""
  );
  const [rating, setRating] = useState<JournalEntry["rating"]>(initial?.rating ?? 0);
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(initial?.photoDataUrl);
  const [busy, setBusy] = useState(false);

  const onCutChange = (id: string) => {
    setCutId(id);
    const c = CUTS.find((x) => x.id === id);
    if (c) setCutName(c.name);
  };

  const onPhoto = async (file: File | null) => {
    if (!file) return;
    setBusy(true);
    try {
      const dataUrl = await fileToCompressedDataUrl(file);
      setPhotoDataUrl(dataUrl);
    } finally {
      setBusy(false);
    }
  };

  const onSave = () => {
    const entry: JournalEntry = {
      id: initial?.id ?? uid(),
      date: initial?.date ?? Date.now(),
      cutId,
      cutName,
      thickness,
      donenessTarget: donenessTarget || undefined,
      pulledTempF: pulledTempF ? Number(pulledTempF) : undefined,
      rating,
      notes,
      photoDataUrl,
    };
    upsertEntry(entry);
    router.push("/journal");
  };

  const onDelete = () => {
    if (!initial?.id) return;
    if (!confirm("Delete this entry?")) return;
    deleteEntry(initial.id);
    router.push("/journal");
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="label">Cut</label>
        <select
          className="input"
          value={cutId}
          onChange={(e) => onCutChange(e.target.value)}
        >
          {CUTS.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Thickness</label>
          <input
            className="input"
            value={thickness}
            onChange={(e) => setThickness(e.target.value)}
            placeholder="e.g. 1.5&quot;"
          />
        </div>
        <div>
          <label className="label">Doneness target</label>
          <input
            className="input"
            value={donenessTarget}
            onChange={(e) => setDonenessTarget(e.target.value)}
            placeholder="Medium Rare"
          />
        </div>
      </div>

      <div>
        <label className="label">Pulled at internal temp (°F)</label>
        <input
          className="input"
          inputMode="numeric"
          value={pulledTempF}
          onChange={(e) => setPulledTempF(e.target.value.replace(/[^0-9]/g, ""))}
          placeholder="135"
        />
      </div>

      <div>
        <label className="label">Rating</label>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setRating(n as JournalEntry["rating"])}
              className={cn(
                "p-2 rounded-lg",
                n <= rating ? "text-ember-400" : "text-coal-600"
              )}
              aria-label={`${n} stars`}
            >
              <Star fill={n <= rating ? "currentColor" : "none"} />
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="label">Notes</label>
        <textarea
          className="input min-h-[120px]"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="What worked, what didn't..."
        />
      </div>

      <div>
        <label className="label">Photo</label>
        {photoDataUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoDataUrl} alt="cook" className="rounded-xl w-full max-h-64 object-cover mb-2" />
        ) : null}
        <label className="btn-secondary w-full cursor-pointer">
          <Camera size={18} />
          {photoDataUrl ? "Replace photo" : "Add photo"}
          <input
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => onPhoto(e.target.files?.[0] ?? null)}
          />
        </label>
      </div>

      <div className="flex gap-2 pt-2">
        <button onClick={onSave} disabled={busy} className="btn-primary flex-1">
          <Save size={18} /> Save
        </button>
        {initial?.id && (
          <button onClick={onDelete} className="btn-danger" aria-label="Delete">
            <Trash2 size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
