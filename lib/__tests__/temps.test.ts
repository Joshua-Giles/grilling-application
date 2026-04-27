import { describe, it, expect } from "vitest";
import { fToC, cToF, formatTemp } from "../temps";

describe("temp conversion", () => {
  it("fToC works for known points", () => {
    expect(fToC(32)).toBe(0);
    expect(fToC(212)).toBe(100);
    expect(fToC(145)).toBe(63);
  });
  it("cToF round-trip is approximate", () => {
    expect(cToF(fToC(145))).toBeGreaterThanOrEqual(144);
    expect(cToF(fToC(145))).toBeLessThanOrEqual(146);
  });
  it("formatTemp respects units", () => {
    expect(formatTemp(145, "F")).toBe("145°F");
    expect(formatTemp(212, "C")).toBe("100°C");
  });
});
