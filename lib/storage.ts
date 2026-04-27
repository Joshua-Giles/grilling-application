"use client";

const PREFIX = "gmc:";

export const StorageKeys = {
  settings: `${PREFIX}settings`,
  journal: `${PREFIX}journal`,
  sessions: `${PREFIX}sessions`,
} as const;

export function readJSON<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJSON<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    // localStorage quota likely exceeded
    console.warn("storage write failed", err);
  }
}

export function removeKey(key: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(key);
}

/** Approximate localStorage usage in bytes (best-effort). */
export function approximateStorageBytes(): number {
  if (typeof window === "undefined") return 0;
  let total = 0;
  for (let i = 0; i < window.localStorage.length; i++) {
    const k = window.localStorage.key(i);
    if (!k) continue;
    const v = window.localStorage.getItem(k) ?? "";
    total += k.length + v.length;
  }
  return total * 2; // UTF-16
}
