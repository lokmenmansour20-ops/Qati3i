export type SpeciesKey = "sheep" | "goat" | "cattle";

export interface SpeciesRule {
  key: SpeciesKey;
  labelAr: string;
  labelFr: string;
  gestationDays: number;
  weaningAgeDays: number;
  breedingMinAgeDays: number;
}

export const SPECIES_RULES: Record<SpeciesKey, SpeciesRule> = {
  sheep: {
    key: "sheep",
    labelAr: "أغنام",
    labelFr: "Ovins",
    gestationDays: 150,
    weaningAgeDays: 60,
    breedingMinAgeDays: 240,
  },
  goat: {
    key: "goat",
    labelAr: "ماعز",
    labelFr: "Caprins",
    gestationDays: 150,
    weaningAgeDays: 60,
    breedingMinAgeDays: 240,
  },
  cattle: {
    key: "cattle",
    labelAr: "أبقار",
    labelFr: "Bovins",
    gestationDays: 283,
    weaningAgeDays: 90,
    breedingMinAgeDays: 450,
  },
};

export function inferSpeciesKey(speciesAr: string): SpeciesKey {
  if (speciesAr.includes("ماعز")) return "goat";
  if (speciesAr.includes("أبقار") || speciesAr.includes("بقر")) return "cattle";
  return "sheep";
}

function parseIsoDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1));
}

function formatIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function addDays(dateStr: string, days: number): string {
  const dt = parseIsoDate(dateStr);
  dt.setUTCDate(dt.getUTCDate() + days);
  return formatIsoDate(dt);
}

function diffDaysFromToday(targetDateStr: string): number {
  const now = new Date();
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const targetUtc = parseIsoDate(targetDateStr).getTime();
  return Math.round((targetUtc - todayUtc) / 86400000);
}

export interface ComputedLifecycle {
  expectedBirthDate?: string;
  daysUntilBirth?: number;
  expectedWeaningDate?: string;
  daysUntilWeaning?: number;
  breedingReadyDate: string;
  isBreedingReady: boolean;
  daysUntilBreedingReady: number;
}

export function computeAnimalLifecycle(params: {
  speciesAr: string;
  birthDate: string;
  pregnant: boolean;
  matingDate?: string;
  weaned?: boolean;
}): ComputedLifecycle {
  const rule = SPECIES_RULES[inferSpeciesKey(params.speciesAr)];

  const breedingReadyDate = addDays(params.birthDate, rule.breedingMinAgeDays);
  const daysUntilBreedingReady = diffDaysFromToday(breedingReadyDate);
  const isBreedingReady = daysUntilBreedingReady <= 0;

  let expectedBirthDate: string | undefined;
  let daysUntilBirth: number | undefined;
  if (params.pregnant && params.matingDate) {
    expectedBirthDate = addDays(params.matingDate, rule.gestationDays);
    daysUntilBirth = diffDaysFromToday(expectedBirthDate);
  }

  let expectedWeaningDate: string | undefined;
  let daysUntilWeaning: number | undefined;
  if (params.weaned === false && params.birthDate) {
    expectedWeaningDate = addDays(params.birthDate, rule.weaningAgeDays);
    daysUntilWeaning = diffDaysFromToday(expectedWeaningDate);
  }

  return {
    expectedBirthDate,
    daysUntilBirth,
    expectedWeaningDate,
    daysUntilWeaning,
    breedingReadyDate,
    isBreedingReady,
    daysUntilBreedingReady,
  };
}