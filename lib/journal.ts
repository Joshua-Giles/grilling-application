"use client";

import type { JournalEntry } from "./types";
import { StorageKeys, readJSON, writeJSON } from "./storage";

export function listEntries(): JournalEntry[] {
  return readJSON<JournalEntry[]>(StorageKeys.journal, []).sort((a, b) => b.date - a.date);
}

export function getEntry(id: string): JournalEntry | undefined {
  return listEntries().find((e) => e.id === id);
}

export function upsertEntry(entry: JournalEntry): void {
  const all = readJSON<JournalEntry[]>(StorageKeys.journal, []);
  const idx = all.findIndex((e) => e.id === entry.id);
  if (idx >= 0) all[idx] = entry;
  else all.push(entry);
  writeJSON(StorageKeys.journal, all);
}

export function deleteEntry(id: string): void {
  const all = readJSON<JournalEntry[]>(StorageKeys.journal, []);
  writeJSON(
    StorageKeys.journal,
    all.filter((e) => e.id !== id)
  );
}

/**
 * Resize an image File client-side and return a JPEG dataURL under ~250KB.
 */
export async function fileToCompressedDataUrl(
  file: File,
  maxDim = 1200,
  quality = 0.8
): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = reject;
    r.readAsDataURL(file);
  });
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = reject;
    i.src = dataUrl;
  });
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const w = Math.round(img.width * scale);
  const h = Math.round(img.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return dataUrl;
  ctx.drawImage(img, 0, 0, w, h);
  return canvas.toDataURL("image/jpeg", quality);
}
