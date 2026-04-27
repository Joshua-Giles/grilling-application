import type { Cut, CookPhase, GrillType, ThicknessOption } from "./types";

/**
 * Generates a phase-based cook plan from a cut + selections.
 * Heuristics:
 *  - Long cooks (>= 60 min/side, e.g. brisket, ribs) get a single "monitor" phase + rest.
 *  - Short cooks get: preheat, sear side 1, sear side 2, optional finish-indirect, rest.
 *  - Doneness target nudges per-side time slightly.
 */
export function buildCookPlan(
  cut: Cut,
  thicknessLabel: string,
  grillType: GrillType,
  donenessLabel?: string
): CookPhase[] {
  const thickness: ThicknessOption =
    cut.thicknessOptions.find((t) => t.label === thicknessLabel) ?? cut.thicknessOptions[0];

  const perSide = thickness.perSideMinutes;
  const phases: CookPhase[] = [];

  // Long cooks (smoking / low-and-slow)
  if (perSide >= 60) {
    phases.push({
      label: "Preheat grill / smoker",
      durationSec: 10 * 60,
      note: cut.grillTypeNotes[grillType] ?? "Stabilize at target temp before adding meat.",
    });
    phases.push({
      label: "Cook (monitor temp & spritz)",
      durationSec: Math.round(perSide * 60),
      note: "Probe for doneness — time is approximate. Pull when probe-tender.",
    });
    phases.push({
      label: "Rest",
      durationSec: cut.restMinutes * 60,
      note: "Wrap and rest in a cooler or warm oven.",
    });
    return phases;
  }

  // Short cooks
  phases.push({
    label: "Preheat grill",
    durationSec: 8 * 60,
    note: cut.grillTypeNotes[grillType] ?? "Get the grates hot and clean.",
  });

  // Doneness adjustment: each step from rare adds ~30s/side
  let adjust = 0;
  if (donenessLabel && cut.donenessLevels) {
    const idx = cut.donenessLevels.findIndex((d) => d.label === donenessLabel);
    if (idx >= 0) adjust = idx * 0.5; // minutes per side
  }

  const sideMinutes = Math.max(0.5, perSide + adjust);
  const sideSec = Math.round(sideMinutes * 60);

  phases.push({ label: "Sear — side 1", durationSec: sideSec, note: "Don't move it. Let the crust form." });
  phases.push({ label: "Sear — side 2", durationSec: sideSec, note: "Flip once for the best crust." });

  // For thicker pieces, add an indirect finish
  if (thickness.inches >= 1.25 && cut.usdaSafeTempF > 0) {
    phases.push({
      label: "Finish indirect",
      durationSec: Math.round(sideSec * 0.6),
      note: `Move off direct heat; pull ~5°F below your target (${donenessLabel ?? "doneness"}).`,
    });
  }

  if (cut.restMinutes > 0) {
    phases.push({
      label: "Rest",
      durationSec: cut.restMinutes * 60,
      note: "Tent loosely with foil. Carryover finishes the cook.",
    });
  }

  return phases;
}

export function totalPlanSeconds(phases: CookPhase[]): number {
  return phases.reduce((sum, p) => sum + p.durationSec, 0);
}
