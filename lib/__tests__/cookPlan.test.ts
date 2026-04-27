import { describe, it, expect } from "vitest";
import { buildCookPlan, totalPlanSeconds } from "../cookPlan";
import type { Cut } from "../types";

const ribeye: Cut = {
  id: "ribeye",
  category: "beef",
  name: "Ribeye",
  description: "",
  usdaSafeTempF: 145,
  donenessLevels: [
    { label: "Rare", tempF: 125 },
    { label: "Medium Rare", tempF: 135 },
    { label: "Medium", tempF: 145 },
  ],
  thicknessOptions: [{ label: '1"', inches: 1, perSideMinutes: 4 }],
  grillTypeNotes: { charcoal: "two-zone" },
  restMinutes: 5,
  tips: [],
};

const brisket: Cut = {
  ...ribeye,
  id: "brisket",
  name: "Brisket",
  thicknessOptions: [{ label: "packer", inches: 4, perSideMinutes: 360 }],
  donenessLevels: undefined,
  restMinutes: 60,
};

describe("buildCookPlan", () => {
  it("produces preheat + 2 sears + rest for short cooks", () => {
    const plan = buildCookPlan(ribeye, '1"', "charcoal", "Medium Rare");
    const labels = plan.map((p) => p.label);
    expect(labels).toContain("Preheat grill");
    expect(labels.filter((l) => l.startsWith("Sear")).length).toBe(2);
    expect(labels).toContain("Rest");
  });

  it("uses smoking phase shape for long cooks", () => {
    const plan = buildCookPlan(brisket, "packer", "charcoal");
    const labels = plan.map((p) => p.label);
    expect(labels[0]).toMatch(/Preheat/);
    expect(labels[1]).toMatch(/Cook/);
    expect(labels[labels.length - 1]).toBe("Rest");
  });

  it("totalPlanSeconds is sum of phase durations", () => {
    const plan = buildCookPlan(ribeye, '1"', "gas", "Medium");
    const total = plan.reduce((s, p) => s + p.durationSec, 0);
    expect(totalPlanSeconds(plan)).toBe(total);
  });
});
