export type CutCategory = "beef" | "pork" | "poultry" | "seafood" | "veg";
export type GrillType = "charcoal" | "gas" | "pellet";

export type DonenessLevel = {
  label: string;
  tempF: number;
};

export type ThicknessOption = {
  label: string;
  inches: number;
  perSideMinutes: number;
};

export type Cut = {
  id: string;
  category: CutCategory;
  name: string;
  description: string;
  usdaSafeTempF: number;
  donenessLevels?: DonenessLevel[];
  thicknessOptions: ThicknessOption[];
  grillTypeNotes: Partial<Record<GrillType, string>>;
  restMinutes: number;
  tips: string[];
};

export type CookPhase = {
  label: string;
  durationSec: number;
  startedAt?: number;
  completedAt?: number;
  note?: string;
};

export type CookSessionStatus = "running" | "paused" | "completed" | "cancelled";

export type CookSession = {
  id: string;
  cutId: string;
  cutName: string;
  startedAt: number;
  thickness: string;
  doneness?: string;
  grillType: GrillType;
  phases: CookPhase[];
  currentPhaseIndex: number;
  status: CookSessionStatus;
  pausedAt?: number;
  totalPausedMs: number;
};

export type JournalEntry = {
  id: string;
  date: number;
  cutId: string;
  cutName: string;
  thickness: string;
  donenessTarget?: string;
  pulledTempF?: number;
  rating: 0 | 1 | 2 | 3 | 4 | 5;
  notes: string;
  photoDataUrl?: string;
};

export type Settings = {
  units: "F" | "C";
  sound: boolean;
  sunMode: boolean;
  theme: "dark" | "light";
};
