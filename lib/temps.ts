export function fToC(f: number): number {
  return Math.round(((f - 32) * 5) / 9);
}

export function cToF(c: number): number {
  return Math.round((c * 9) / 5 + 32);
}

export function formatTemp(f: number, units: "F" | "C"): string {
  if (units === "C") return `${fToC(f)}°C`;
  return `${f}°F`;
}
