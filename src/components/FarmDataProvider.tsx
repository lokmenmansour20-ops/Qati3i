"use client";

import React, { createContext, useContext, useSyncExternalStore } from "react";

export interface AnimalItem {
  id: string;
  nameAr: string;
  nameFr: string;
  speciesAr: string;
  speciesFr: string;
  breedAr: string;
  breedFr: string;
  gender: "female" | "male";
  birthDate: string;
  statusAr: string;
  statusFr: string;
  motherId?: string;
  fatherId?: string;
  pregnant: boolean;
  matingDate?: string;
  gestationDays?: number;
  weaned?: boolean;
  lastHealthAr: string;
  lastHealthFr: string;
}

export interface HealthLogItem {
  id: string;
  animalId: string;
  date: string;
  noteAr: string;
  noteFr: string;
}

export interface FeedStockItem {
  id: string;
  nameAr: string;
  nameFr: string;
  qtyKg: number;
  minKg: number;
}

export interface FinanceTxItem {
  id: string;
  date: string;
  kind: "expense" | "income";
  title: string;
  millimes: string;
}

export interface ActivityItem {
  id: string;
  icon: string;
  titleAr: string;
  titleFr: string;
  detailAr: string;
  detailFr: string;
  timeAr: string;
  timeFr: string;
}

interface FarmState {
  animals: AnimalItem[];
  healthLogs: HealthLogItem[];
  feedStock: FeedStockItem[];
  transactions: FinanceTxItem[];
  activities: ActivityItem[];
}

interface FarmContextType extends FarmState {
  addAnimal: (animal: Omit<AnimalItem, "lastHealthAr" | "lastHealthFr">) => void;
  updateAnimal: (id: string, patch: Partial<AnimalItem>) => void;
  addHealthLog: (animalId: string, note: string) => void;
  consumeFeed: (id: string, kg: number) => void;
  restockFeed: (id: string, kg: number) => void;
  addTransaction: (kind: "expense" | "income", title: string, millimes: bigint) => void;
  exportSnapshotJson: () => string;
  importSnapshotJson: (raw: string) => boolean;
  resetDemoData: () => void;
}

const STORAGE_KEY = "qati3i_farm_state_v1";

const defaultState: FarmState = {
  animals: [
    {
      id: "Q-0001",
      nameAr: "نعجة 01",
      nameFr: "Brebis 01",
      speciesAr: "أغنام",
      speciesFr: "Ovins",
      breedAr: "برقي",
      breedFr: "Barbarine",
      gender: "female",
      birthDate: "2023-03-12",
      statusAr: "حامل",
      statusFr: "Gestante",
      motherId: "Q-0010",
      fatherId: "Q-0004",
      pregnant: true,
      matingDate: "2026-07-15",
      gestationDays: 150,
      lastHealthAr: "لقاح وقائي موسمي",
      lastHealthFr: "Vaccin saisonnier",
    },
    {
      id: "Q-0004",
      nameAr: "كبش الفحل 04",
      nameFr: "Bélier 04",
      speciesAr: "أغنام",
      speciesFr: "Ovins",
      breedAr: "برقي",
      breedFr: "Barbarine",
      gender: "male",
      birthDate: "2022-05-10",
      statusAr: "نشط للتلقيح",
      statusFr: "Actif",
      pregnant: false,
      lastHealthAr: "فحص دوري سليم",
      lastHealthFr: "Contrôle sain",
    },
    {
      id: "Q-0010",
      nameAr: "نعجة الأم 10",
      nameFr: "Brebis mère 10",
      speciesAr: "أغنام",
      speciesFr: "Ovins",
      breedAr: "برقي",
      breedFr: "Barbarine",
      gender: "female",
      birthDate: "2021-02-18",
      statusAr: "مرضعة",
      statusFr: "Allaitante",
      pregnant: false,
      lastHealthAr: "فيتامينات ومعادن",
      lastHealthFr: "Vitamines & minéraux",
    },
    {
      id: "Q-0102",
      nameAr: "حمل 102",
      nameFr: "Agneau 102",
      speciesAr: "أغنام",
      speciesFr: "Ovins",
      breedAr: "برقي",
      breedFr: "Barbarine",
      gender: "male",
      birthDate: "2026-09-25",
      statusAr: "قرب الفطام",
      statusFr: "Sevrage proche",
      motherId: "Q-0001",
      fatherId: "Q-0004",
      pregnant: false,
      weaned: false,
      lastHealthAr: "تحصين أولي",
      lastHealthFr: "Primo-vaccination",
    },
  ],
  healthLogs: [
    {
      id: "h1",
      animalId: "Q-0001",
      date: "2026-10-15",
      noteAr: "لقاح وقائي موسمي — موعد التذكير القادم بعد 90 يوماً",
      noteFr: "Vaccin saisonnier — rappel dans 90 j",
    },
  ],
  feedStock: [
    { id: "s1", nameAr: "علف مركز", nameFr: "Aliment concentré", qtyKg: 180, minKg: 200 },
    { id: "s2", nameAr: "تبن / قش", nameFr: "Paille / Foin", qtyKg: 950, minKg: 300 },
  ],
  transactions: [
    { id: "f1", date: "2026-12-05", kind: "expense", title: "شراء علف مركز", millimes: "120000" },
    { id: "f2", date: "2026-12-07", kind: "income", title: "بيع خروف", millimes: "450000" },
  ],
  activities: [
    {
      id: "a1",
      icon: "🐑",
      titleAr: "تهيئة سجل القطيع",
      titleFr: "Initialisation du troupeau",
      detailAr: "النظام جاهز لتسجيل الحيوانات والمتابعة اليومية",
      detailFr: "Système prêt pour le suivi quotidien",
      timeAr: "اليوم",
      timeFr: "Aujourd'hui",
    },
  ],
};

const farmListeners = new Set<() => void>();
function subscribeFarm(cb: () => void) {
  farmListeners.add(cb);
  return () => farmListeners.delete(cb);
}
function notifyFarm() {
  farmListeners.forEach((cb) => cb());
}

let cachedRaw = "";
let cachedState: FarmState = defaultState;

function getFarmSnapshot(): FarmState {
  if (typeof window === "undefined") return defaultState;
  const raw = window.localStorage.getItem(STORAGE_KEY) || "";
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    if (!raw) {
      cachedState = defaultState;
    } else {
      try {
        const parsed = JSON.parse(raw) as Partial<FarmState>;
        cachedState = {
          animals: Array.isArray(parsed.animals) ? parsed.animals : defaultState.animals,
          healthLogs: Array.isArray(parsed.healthLogs) ? parsed.healthLogs : defaultState.healthLogs,
          feedStock: Array.isArray(parsed.feedStock) ? parsed.feedStock : defaultState.feedStock,
          transactions: Array.isArray(parsed.transactions) ? parsed.transactions : defaultState.transactions,
          activities: Array.isArray(parsed.activities) ? parsed.activities : defaultState.activities,
        };
      } catch {
        cachedState = defaultState;
      }
    }
  }
  return cachedState;
}

function getFarmServerSnapshot(): FarmState {
  return defaultState;
}

function writeState(next: FarmState) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  notifyFarm();
}

const FarmContext = createContext<FarmContextType | undefined>(undefined);

export function FarmDataProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(subscribeFarm, getFarmSnapshot, getFarmServerSnapshot);

  const pushActivity = (
    prev: FarmState,
    icon: string,
    titleAr: string,
    titleFr: string,
    detailAr: string,
    detailFr: string
  ): ActivityItem[] => [
    {
      id: `act-${Date.now()}`,
      icon,
      titleAr,
      titleFr,
      detailAr,
      detailFr,
      timeAr: "الآن",
      timeFr: "À l'instant",
    },
    ...prev.activities.slice(0, 14),
  ];

  const addAnimal = (animal: Omit<AnimalItem, "lastHealthAr" | "lastHealthFr">) => {
    writeState({
      ...state,
      animals: [
        {
          ...animal,
          lastHealthAr: "سجل جديد — سليم",
          lastHealthFr: "Nouveau — Sain",
        },
        ...state.animals,
      ],
      activities: pushActivity(
        state,
        "🐑",
        "إضافة حيوان جديد",
        "Nouvel animal ajouté",
        `${animal.nameAr} (${animal.id})`,
        `${animal.nameFr} (${animal.id})`
      ),
    });
  };

  const updateAnimal = (id: string, patch: Partial<AnimalItem>) => {
    writeState({
      ...state,
      animals: state.animals.map((a) => (a.id === id ? { ...a, ...patch } : a)),
      activities: pushActivity(
        state,
        "✏️",
        "تحديث بيانات حيوان",
        "Mise à jour animal",
        `المعرف: ${id}`,
        `ID : ${id}`
      ),
    });
  };

  const addHealthLog = (animalId: string, note: string) => {
    const today = new Date().toISOString().slice(0, 10);
    writeState({
      ...state,
      healthLogs: [
        {
          id: `h-${Date.now()}`,
          animalId,
          date: today,
          noteAr: note,
          noteFr: note,
        },
        ...state.healthLogs,
      ],
      animals: state.animals.map((a) =>
        a.id === animalId ? { ...a, lastHealthAr: note, lastHealthFr: note } : a
      ),
      activities: pushActivity(
        state,
        "🩺",
        "تسجيل علاج / لقاح",
        "Soin / Vaccin enregistré",
        `${animalId}: ${note}`,
        `${animalId} : ${note}`
      ),
    });
  };

  const consumeFeed = (id: string, kg: number) => {
    const amount = Math.max(1, kg);
    const target = state.feedStock.find((f) => f.id === id);
    writeState({
      ...state,
      feedStock: state.feedStock.map((f) =>
        f.id === id ? { ...f, qtyKg: Math.max(0, f.qtyKg - amount) } : f
      ),
      activities: pushActivity(
        state,
        "🌾",
        "استهلاك علف",
        "Consommation aliment",
        `${amount} كغ من ${target?.nameAr ?? ""}`,
        `${amount} kg de ${target?.nameFr ?? ""}`
      ),
    });
  };

  const restockFeed = (id: string, kg: number) => {
    const amount = Math.max(1, kg);
    const target = state.feedStock.find((f) => f.id === id);
    writeState({
      ...state,
      feedStock: state.feedStock.map((f) =>
        f.id === id ? { ...f, qtyKg: f.qtyKg + amount } : f
      ),
      activities: pushActivity(
        state,
        "📦",
        "تزويد مخزون العلف",
        "Réapprovisionnement",
        `+${amount} كغ (${target?.nameAr ?? ""})`,
        `+${amount} kg (${target?.nameFr ?? ""})`
      ),
    });
  };

  const addTransaction = (kind: "expense" | "income", title: string, millimes: bigint) => {
    const today = new Date().toISOString().slice(0, 10);
    writeState({
      ...state,
      transactions: [
        {
          id: `tx-${Date.now()}`,
          date: today,
          kind,
          title,
          millimes: millimes.toString(),
        },
        ...state.transactions,
      ],
      activities: pushActivity(
        state,
        "💰",
        kind === "income" ? "تسجيل مبيعات" : "تسجيل مصروف",
        kind === "income" ? "Vente enregistrée" : "Dépense enregistrée",
        `${title} (${millimes.toString()} مليم)`,
        `${title} (${millimes.toString()} millimes)`
      ),
    });
  };

  const exportSnapshotJson = () => JSON.stringify(state, null, 2);

  const importSnapshotJson = (raw: string): boolean => {
    try {
      const parsed = JSON.parse(raw) as Partial<FarmState>;
      if (!Array.isArray(parsed.animals)) return false;
      writeState({
        animals: parsed.animals,
        healthLogs: Array.isArray(parsed.healthLogs) ? parsed.healthLogs : [],
        feedStock: Array.isArray(parsed.feedStock) ? parsed.feedStock : [],
        transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
        activities: Array.isArray(parsed.activities) ? parsed.activities : [],
      });
      return true;
    } catch {
      return false;
    }
  };

  const resetDemoData = () => writeState(defaultState);

  return (
    <FarmContext.Provider
      value={{
        ...state,
        addAnimal,
        updateAnimal,
        addHealthLog,
        consumeFeed,
        restockFeed,
        addTransaction,
        exportSnapshotJson,
        importSnapshotJson,
        resetDemoData,
      }}
    >
      {children}
    </FarmContext.Provider>
  );
}

export function useFarm() {
  const ctx = useContext(FarmContext);
  if (!ctx) throw new Error("useFarm must be used inside FarmDataProvider");
  return ctx;
}