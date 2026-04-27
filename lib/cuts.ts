import cutsData from "@/data/cuts.json";
import type { Cut, CutCategory } from "./types";

export const CUTS: Cut[] = cutsData as Cut[];

export const CATEGORY_LABELS: Record<CutCategory, string> = {
  beef: "Beef",
  pork: "Pork",
  poultry: "Poultry",
  seafood: "Seafood",
  veg: "Veggies & More",
};

export function getCut(id: string): Cut | undefined {
  return CUTS.find((c) => c.id === id);
}

export function searchCuts(query: string, category?: CutCategory): Cut[] {
  const q = query.trim().toLowerCase();
  return CUTS.filter((c) => {
    if (category && c.category !== category) return false;
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q)
    );
  });
}
