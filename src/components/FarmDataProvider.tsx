"use client";

import React, { createContext, useContext, useEffect, useState, useSyncExternalStore } from "react";
import { getSupabaseClient } from "@/lib/supabase";

export interface MatingRecord {
  id: string;
  date: string;
  maleId?: string;
}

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
  matingMaleId?: string;
  matingHistory?: MatingRecord[];
  gestationDays?: number;
  weaned?: boolean;
  sold?: boolean;
  dead?: boolean;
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

export interface VetDirectoryItem {
  id: string;
  nameAr: string;
  nameFr: string;
  governorateAr: string;
  governorateFr: string;
  cityAr: string;
  cityFr: string;
  phone: string;
}

export interface FarmerAccount {
  userId?: string;
  farmId?: string;
  fullName: string;
  farmName: string;
  governorate: string;
  email: string;
  offlineMode?: boolean;
}

interface FarmState {
  animals: AnimalItem[];
  healthLogs: HealthLogItem[];
  feedStock: FeedStockItem[];
  transactions: FinanceTxItem[];
  activities: ActivityItem[];
  vets: VetDirectoryItem[];
  farmerAccount: FarmerAccount | null;
  adminUnlocked: boolean;
}

interface FarmContextType extends FarmState {
  syncingCloud: boolean;
  addAnimal: (animal: Omit<AnimalItem, "lastHealthAr" | "lastHealthFr">) => void;
  addAnimalsBulk: (items: Array<Omit<AnimalItem, "id" | "lastHealthAr" | "lastHealthFr">>) => number;
  updateAnimal: (id: string, patch: Partial<AnimalItem>) => void;
  recordMating: (
    femaleId: string,
    maleId: string | undefined,
    matingDate: string
  ) => { ok: boolean; reasonAr: string; reasonFr: string };
  recordBirthFromDam: (
    damId: string,
    childGender?: "female" | "male",
    customName?: string
  ) => { childId: string; motherId: string; fatherId?: string } | null;
  recordSale: (animalId: string, priceMillimes: bigint, note?: string) => boolean;
  recordDeath: (animalId: string, reason?: string) => boolean;
  addHealthLog: (animalId: string, note: string) => void;
  consumeFeed: (id: string, kg: number) => void;
  restockFeed: (id: string, kg: number) => void;
  addTransaction: (kind: "expense" | "income", title: string, millimes: bigint) => void;
  loginFarmer: (account: FarmerAccount, options?: { cleanStart?: boolean }) => void;
  logoutFarmer: () => void;
  unlockAdmin: (pin: string) => boolean;
  lockAdmin: () => void;
  addVetByAdmin: (vet: Omit<VetDirectoryItem, "id">) => void;
  removeVetByAdmin: (id: string) => void;
  exportSnapshotJson: () => string;
  importSnapshotJson: (raw: string) => boolean;
  resetDemoData: () => void;
}

const STORAGE_KEY = "qati3i_farm_state_v1";

const DEFAULT_VETS: VetDirectoryItem[] = [
  { id: "v1", nameAr: "د. كريم المنصوري", nameFr: "Dr Karim Mansouri", governorateAr: "تطاوين", governorateFr: "Tataouine", cityAr: "تطاوين المدينة", cityFr: "Tataouine Centre", phone: "+216 75 840 112" },
  { id: "v2", nameAr: "د. سلمى بن عمر", nameFr: "Dr Salma Ben Omar", governorateAr: "مدنين", governorateFr: "Médenine", cityAr: "مدنين", cityFr: "Médenine", phone: "+216 75 642 309" },
  { id: "v3", nameAr: "د. أنيس الجلاصي", nameFr: "Dr Anis Jlassi", governorateAr: "قابس", governorateFr: "Gabès", cityAr: "قابس", cityFr: "Gabès", phone: "+216 75 270 455" },
  { id: "v4", nameAr: "د. مروان العيادي", nameFr: "Dr Marouane Ayadi", governorateAr: "صفاقس", governorateFr: "Sfax", cityAr: "صفاقس", cityFr: "Sfax", phone: "+216 74 412 880" },
  { id: "v5", nameAr: "د. هدى السعيدي", nameFr: "Dr Houda Saidi", governorateAr: "سيدي بوزيد", governorateFr: "Sidi Bouzid", cityAr: "سيدي بوزيد", cityFr: "Sidi Bouzid", phone: "+216 76 631 204" },
  { id: "v6", nameAr: "د. طارق الحامدي", nameFr: "Dr Tarek Hamdi", governorateAr: "القيروان", governorateFr: "Kairouan", cityAr: "القيروان", cityFr: "Kairouan", phone: "+216 77 228 910" },
];

function sanitizeAnimal(raw: AnimalItem): AnimalItem {
  const isSold = Boolean(raw.sold);
  const isDead = Boolean(raw.dead);
  if (isSold || isDead) {
    return {
      ...raw,
      sold: isSold,
      dead: isDead,
      pregnant: false,
      weaned: true,
      matingDate: undefined,
      matingMaleId: undefined,
      matingHistory: Array.isArray(raw.matingHistory) ? raw.matingHistory : [],
    };
  }
  const isPregnant = Boolean(raw.pregnant);
  if (isPregnant) {
    return {
      ...raw,
      sold: false,
      dead: false,
      pregnant: true,
      weaned: undefined,
      matingHistory: Array.isArray(raw.matingHistory) ? raw.matingHistory : [],
    };
  }
  if (raw.weaned === false) {
    return {
      ...raw,
      sold: false,
      dead: false,
      pregnant: false,
      weaned: false,
      matingDate: undefined,
      matingMaleId: undefined,
      matingHistory: [],
    };
  }
  return {
    ...raw,
    sold: false,
    dead: false,
    pregnant: false,
    weaned: raw.weaned ?? true,
    matingHistory: Array.isArray(raw.matingHistory) ? raw.matingHistory : [],
  };
}

const defaultState: FarmState = {
  animals: [],
  healthLogs: [],
  feedStock: [],
  transactions: [],
  activities: [],  vets: DEFAULT_VETS,
  farmerAccount: null,
  adminUnlocked: false,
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

function parseAndSanitizeState(rawStr: string): FarmState {
  const parsed = JSON.parse(rawStr) as Partial<FarmState>;
  const rawAnimals = Array.isArray(parsed.animals) ? parsed.animals : defaultState.animals;
  return {
    animals: rawAnimals.map(sanitizeAnimal),
    healthLogs: Array.isArray(parsed.healthLogs) ? parsed.healthLogs : defaultState.healthLogs,
    feedStock: Array.isArray(parsed.feedStock) ? parsed.feedStock : defaultState.feedStock,
    transactions: Array.isArray(parsed.transactions) ? parsed.transactions : defaultState.transactions,
    activities: Array.isArray(parsed.activities) ? parsed.activities : defaultState.activities,
    vets: Array.isArray(parsed.vets) && parsed.vets.length > 0 ? parsed.vets : DEFAULT_VETS,
    farmerAccount: parsed.farmerAccount ?? null,
    adminUnlocked: Boolean(parsed.adminUnlocked),
  };
}

function getFarmSnapshot(): FarmState {
  if (typeof window === "undefined") return defaultState;
  const raw = window.localStorage.getItem(STORAGE_KEY) || "";
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    if (!raw) {
      cachedState = defaultState;
    } else {
      try {
        cachedState = parseAndSanitizeState(raw);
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
  const sanitizedNext: FarmState = {
    ...next,
    animals: next.animals.map(sanitizeAnimal),
  };
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitizedNext));
  }
  notifyFarm();
}

const FarmContext = createContext<FarmContextType | undefined>(undefined);

export function FarmDataProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(subscribeFarm, getFarmSnapshot, getFarmServerSnapshot);
  const [syncingCloud, setSyncingCloud] = useState(false);

  const syncStateToSupabase = async (targetState: FarmState, farmId: string) => {
    const supabase = getSupabaseClient();
    if (!supabase || !farmId) return;

    await Promise.all([
      supabase.from("animals").upsert(
        targetState.animals.map((a) => ({
          id: a.id,
          farm_id: farmId,
          name_ar: a.nameAr,
          name_fr: a.nameFr,
          species_ar: a.speciesAr,
          species_fr: a.speciesFr,
          breed_ar: a.breedAr,
          breed_fr: a.breedFr,
          gender: a.gender,
          birth_date: a.birthDate,
          status_ar: a.statusAr,
          status_fr: a.statusFr,
          mother_id: a.motherId ?? null,
          father_id: a.fatherId ?? null,
          pregnant: a.pregnant,
          mating_date: a.matingDate ?? null,
          mating_male_id: a.matingMaleId ?? null,
          mating_history: a.matingHistory ?? [],
          gestation_days: a.gestationDays ?? null,
          weaned: a.weaned ?? true,
          sold: Boolean(a.sold),
          dead: Boolean(a.dead),
          last_health_ar: a.lastHealthAr,
          last_health_fr: a.lastHealthFr,
        })),
        { onConflict: "farm_id,id" }
      ),
      supabase.from("health_logs").upsert(
        targetState.healthLogs.map((h) => ({
          id: h.id,
          farm_id: farmId,
          animal_id: h.animalId,
          log_date: h.date,
          note_ar: h.noteAr,
          note_fr: h.noteFr,
        })),
        { onConflict: "farm_id,id" }
      ),
      supabase.from("feed_stock").upsert(
        targetState.feedStock.map((f) => ({
          id: f.id,
          farm_id: farmId,
          name_ar: f.nameAr,
          name_fr: f.nameFr,
          qty_kg: f.qtyKg,
          min_kg: f.minKg,
        })),
        { onConflict: "farm_id,id" }
      ),
      supabase.from("finance_transactions").upsert(
        targetState.transactions.map((tx) => ({
          id: tx.id,
          farm_id: farmId,
          tx_date: tx.date,
          kind: tx.kind,
          title: tx.title,
          millimes: Number(tx.millimes || "0"),
        })),
        { onConflict: "farm_id,id" }
      ),
      supabase.from("activities").upsert(
        targetState.activities.map((act) => ({
          id: act.id,
          farm_id: farmId,
          icon: act.icon,
          title_ar: act.titleAr,
          title_fr: act.titleFr,
          detail_ar: act.detailAr,
          detail_fr: act.detailFr,
          time_ar: act.timeAr,
          time_fr: act.timeFr,
        })),
        { onConflict: "farm_id,id" }
      ),
    ]);
  };

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    let cancelled = false;

    const hydrateFromCloud = async (userId: string, fallbackAccount?: FarmerAccount | null) => {
      setSyncingCloud(true);
      try {
        const { data: existingFarms } = await supabase
          .from("farms")
          .select("id, name, governorate, owner_id")
          .eq("owner_id", userId)
          .limit(1);

        let farmRow = existingFarms?.[0];
        const resolvedFarmName =
          fallbackAccount?.farmName?.trim() || farmRow?.name || "مزرعتي";
        const resolvedGov =
          fallbackAccount?.governorate?.trim() || farmRow?.governorate || "تطاوين";

        if (!farmRow) {
          const { data: insertedFarm } = await supabase
            .from("farms")
            .insert({
              owner_id: userId,
              name: resolvedFarmName,
              governorate: resolvedGov,
            })
            .select("id, name, governorate, owner_id")
            .single();
          farmRow = insertedFarm ?? undefined;
        }

        if (!farmRow || cancelled) return;

        const farmId = farmRow.id as string;

        const [animalsRes, healthRes, feedRes, txRes, actRes, vetsRes] = await Promise.all([
          supabase.from("animals").select("*").eq("farm_id", farmId),
          supabase.from("health_logs").select("*").eq("farm_id", farmId).order("log_date", { ascending: false }),
          supabase.from("feed_stock").select("*").eq("farm_id", farmId),
          supabase.from("finance_transactions").select("*").eq("farm_id", farmId).order("tx_date", { ascending: false }),
          supabase.from("activities").select("*").eq("farm_id", farmId).order("created_at", { ascending: false }).limit(15),
          supabase.from("regional_vets").select("*"),
        ]);

        if (cancelled) return;

        const mappedAnimals: AnimalItem[] = (animalsRes.data ?? []).map((row) =>
          sanitizeAnimal({
            id: row.id,
            nameAr: row.name_ar,
            nameFr: row.name_fr,
            speciesAr: row.species_ar,
            speciesFr: row.species_fr,
            breedAr: row.breed_ar ?? "",
            breedFr: row.breed_fr ?? "",
            gender: row.gender === "male" ? "male" : "female",
            birthDate: row.birth_date,
            statusAr: row.status_ar,
            statusFr: row.status_fr,
            motherId: row.mother_id ?? undefined,
            fatherId: row.father_id ?? undefined,
            pregnant: Boolean(row.pregnant),
            matingDate: row.mating_date ?? undefined,
            matingMaleId: row.mating_male_id ?? undefined,
            matingHistory: Array.isArray(row.mating_history) ? row.mating_history : [],
            gestationDays: row.gestation_days ?? undefined,
            weaned: row.weaned ?? true,
            sold: Boolean(row.sold),
            dead: Boolean(row.dead),
            lastHealthAr: row.last_health_ar ?? "",
            lastHealthFr: row.last_health_fr ?? "",
          })
        );

        const mappedHealth: HealthLogItem[] = (healthRes.data ?? []).map((row) => ({
          id: row.id,
          animalId: row.animal_id,
          date: row.log_date,
          noteAr: row.note_ar,
          noteFr: row.note_fr,
        }));

        const mappedFeed: FeedStockItem[] = (feedRes.data ?? []).map((row) => ({
          id: row.id,
          nameAr: row.name_ar,
          nameFr: row.name_fr,
          qtyKg: Number(row.qty_kg ?? 0),
          minKg: Number(row.min_kg ?? 0),
        }));

        const mappedTx: FinanceTxItem[] = (txRes.data ?? []).map((row) => ({
          id: row.id,
          date: row.tx_date,
          kind: row.kind === "income" ? "income" : "expense",
          title: row.title,
          millimes: String(row.millimes ?? "0"),
        }));

        const mappedActivities: ActivityItem[] = (actRes.data ?? []).map((row) => ({
          id: row.id,
          icon: row.icon || "📌",
          titleAr: row.title_ar,
          titleFr: row.title_fr,
          detailAr: row.detail_ar ?? "",
          detailFr: row.detail_fr ?? "",
          timeAr: row.time_ar ?? "",
          timeFr: row.time_fr ?? "",
        }));

        const mappedVets: VetDirectoryItem[] =
          vetsRes.data && vetsRes.data.length > 0
            ? vetsRes.data.map((row) => ({
                id: row.id,
                nameAr: row.name_ar,
                nameFr: row.name_fr,
                governorateAr: row.governorate_ar,
                governorateFr: row.governorate_fr,
                cityAr: row.city_ar,
                cityFr: row.city_fr,
                phone: row.phone,
              }))
            : DEFAULT_VETS;

        const currentLocal = getFarmSnapshot();
        const updatedAccount: FarmerAccount = {
          userId,
          farmId,
          fullName: fallbackAccount?.fullName || currentLocal.farmerAccount?.fullName || "مربّي",
          farmName: farmRow.name || resolvedFarmName,
          governorate: farmRow.governorate || resolvedGov,
          email: fallbackAccount?.email || currentLocal.farmerAccount?.email || "",
          offlineMode: false,
        };

        writeState({
          ...currentLocal,
          animals: mappedAnimals.length > 0 || currentLocal.farmerAccount?.userId === userId ? mappedAnimals : currentLocal.animals,
          healthLogs: mappedHealth,
          feedStock: mappedFeed,
          transactions: mappedTx,
          activities: mappedActivities.length > 0 ? mappedActivities : currentLocal.activities,
          vets: mappedVets,
          farmerAccount: updatedAccount,
        });
      } finally {
        if (!cancelled) setSyncingCloud(false);
      }
    };

    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user && !cancelled) {
        const u = data.session.user;
        const meta = (u.user_metadata ?? {}) as Record<string, string>;
        hydrateFromCloud(u.id, {
          userId: u.id,
          fullName: meta.full_name || u.email?.split("@")[0] || "مربّي",
          farmName: meta.farm_name || "مزرعتي",
          governorate: meta.governorate || "تطاوين",
          email: u.email || "",
          offlineMode: false,
        });
      }
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user && !cancelled) {
        const u = session.user;
        const meta = (u.user_metadata ?? {}) as Record<string, string>;
        hydrateFromCloud(u.id, {
          userId: u.id,
          fullName: meta.full_name || u.email?.split("@")[0] || "مربّي",
          farmName: meta.farm_name || "مزرعتي",
          governorate: meta.governorate || "تطاوين",
          email: u.email || "",
          offlineMode: false,
        });
      }
    });

    return () => {
      cancelled = true;
      authListener.subscription.unsubscribe();
    };
  }, []);

  const commitState = (next: FarmState) => {
    writeState(next);
    const farmId = next.farmerAccount?.farmId;
    if (farmId && !next.farmerAccount?.offlineMode) {
      void syncStateToSupabase(next, farmId);
    }
  };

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
    const clean = sanitizeAnimal({
      ...animal,
      weaned: animal.weaned ?? true,
      pregnant: false,
      sold: false,
      dead: false,
      lastHealthAr: "إضافة جديدة — سليم",
      lastHealthFr: "Ajouté — Sain",
    });
    commitState({
      ...state,
      animals: [clean, ...state.animals],
      activities: pushActivity(
        state,
        "📌",
        "إضافة حيوان للقطيع",
        "Animal ajouté au troupeau",
        `${clean.nameAr} (${clean.id}) — ${clean.speciesAr}`,
        `${clean.nameFr} (${clean.id}) — ${clean.speciesFr}`
      ),
    });
  };

  const addAnimalsBulk = (items: Array<Omit<AnimalItem, "id" | "lastHealthAr" | "lastHealthFr">>): number => {
    if (!Array.isArray(items) || items.length === 0) return 0;

    const existingIds = new Set(state.animals.map((a) => a.id.toUpperCase()));
    let counter = state.animals.length + 1;

    const nextId = (): string => {
      while (true) {
        const candidate = `Q-${String(counter).padStart(4, "0")}`;
        counter += 1;
        if (!existingIds.has(candidate.toUpperCase())) {
          existingIds.add(candidate.toUpperCase());
          return candidate;
        }
      }
    };

    const createdList: AnimalItem[] = items.map((item) =>
      sanitizeAnimal({
        ...item,
        id: nextId(),
        weaned: item.weaned ?? true,
        pregnant: false,
        sold: false,
        dead: false,
        lastHealthAr: "إضافة جماعية — سليم",
        lastHealthFr: "Import groupé — Sain",
      })
    );

    const updatedAnimals = [...createdList, ...state.animals];

    commitState({
      ...state,
      animals: updatedAnimals,
      activities: pushActivity(
        state,
        "📥",
        "استيراد جماعي للقطيع",
        "Import groupé du troupeau",
        `تمت إضافة ${createdList.length} رأس إلى القطيع` ,
        `${createdList.length} animaux ajoutés au troupeau`
      ),
    });

    return createdList.length;
  };

  const updateAnimal = (id: string, patch: Partial<AnimalItem>) => {
    commitState({
      ...state,
      animals: state.animals.map((a) => (a.id === id ? sanitizeAnimal({ ...a, ...patch }) : a)),
      activities: pushActivity(
        state,
        "✏️",
        "تحديث بيانات حيوان",
        "Mise à jour animal",
        `المعرّف: ${id}`,
        `ID : ${id}`
      ),
    });
  };

  const recordMating = (femaleId: string, maleId: string | undefined, matingDate: string) => {
    const target = state.animals.find((a) => a.id.toUpperCase() === femaleId.toUpperCase());
    if (!target) {
      return {
        ok: false,
        reasonAr: "لم يتم العثور على الأنثى المحددة.",
        reasonFr: "Femelle introuvable.",
      };
    }
    if (target.sold || target.dead) {
      return {
        ok: false,
        reasonAr: "لا يمكن تسجيل تزاوج لحيوان مُباع أو نافق.",
        reasonFr: "Action impossible sur un animal vendu ou décédé.",
      };
    }
    if (target.gender !== "female") {
      return {
        ok: false,
        reasonAr: "التزاوج يُسجَّل للأنثى فقط.",
        reasonFr: "La saillie s'enregistre pour une femelle.",
      };
    }
    if (target.weaned === false) {
      return {
        ok: false,
        reasonAr: "هذا الحيوان ما زال صغيراً قبل الفطام؛ يجب تأكيد فطامه أولاً.",
        reasonFr: "Cet animal n'est pas encore sevré.",
      };
    }
    if (target.pregnant) {
      return {
        ok: false,
        reasonAr: `الأنثى ${target.id} حامل بالفعل ولا يمكن تسجيل تزاوج ثانٍ فوق الحمل الحالي.`,
        reasonFr: `La femelle ${target.id} est déjà gestante.`,
      };
    }

    const cleanMaleId = maleId?.trim().toUpperCase() || undefined;
    const prevHistory = target.matingHistory || [];
    const repeatCount = prevHistory.length + 1;
    const newRecord: MatingRecord = {
      id: `mt-${Date.now()}`,
      date: matingDate,
      maleId: cleanMaleId,
    };

    commitState({
      ...state,
      animals: state.animals.map((a) =>
        a.id === target.id
          ? sanitizeAnimal({
              ...a,
              pregnant: true,
              weaned: undefined,
              matingDate,
              matingMaleId: cleanMaleId,
              matingHistory: [newRecord, ...prevHistory],
              statusAr: "حامل",
              statusFr: "Gestante",
            })
          : a
      ),
      activities: pushActivity(
        state,
        "🐑",
        "تسجيل تزاوج أنثى",
        "Saillie enregistrée",
        `${target.id} مع ${cleanMaleId ?? "ذكر غير محدد"} (${matingDate}) — محاولة رقم ${repeatCount}`,
        `${target.id} avec ${cleanMaleId ?? "mâle non défini"} (${matingDate}) — n°${repeatCount}`
      ),
    });

    return {
      ok: true,
      reasonAr:
        repeatCount > 1
          ? `تم تسجيل التزاوج للأنثى ${target.id} (هذه عملية التزاوج رقم ${repeatCount} في سجلها) بتاريخ ${matingDate}.`
          : `تم تسجيل التزاوج للأنثى ${target.id} بتاريخ ${matingDate}.`,
      reasonFr: `Saillie enregistrée pour ${target.id} le ${matingDate}.`,
    };
  };

  const recordBirthFromDam = (
    damId: string,
    childGender: "female" | "male" = "female",
    customName?: string
  ) => {
    const dam = state.animals.find((a) => a.id.toUpperCase() === damId.toUpperCase());
    if (!dam) return null;

    const fatherId = dam.matingMaleId?.trim().toUpperCase() || undefined;
    const childId = `Q-${(state.animals.length + 110).toString().padStart(4, "0")}`;
    const today = new Date().toISOString().slice(0, 10);

    const newChild: AnimalItem = sanitizeAnimal({
      id: childId,
      nameAr: customName?.trim() || `مولود ${childId}`,
      nameFr: customName?.trim() || `Nouveau-né ${childId}`,
      speciesAr: dam.speciesAr,
      speciesFr: dam.speciesFr,
      breedAr: dam.breedAr,
      breedFr: dam.breedFr,
      gender: childGender,
      birthDate: today,
      statusAr: "قيد الرضاعة (قبل الفطام)",
      statusFr: "Avant sevrage",
      motherId: dam.id,
      fatherId,
      pregnant: false,
      weaned: false,
      sold: false,
      dead: false,
      matingHistory: [],
      lastHealthAr: "مولود حديثاً — سليم",
      lastHealthFr: "Nouveau-né — Sain",
    });

    const updatedAnimals = [
      newChild,
      ...state.animals.map((a) =>
        a.id === dam.id
          ? sanitizeAnimal({
              ...a,
              pregnant: false,
              matingDate: undefined,
              matingMaleId: undefined,
              statusAr: "مرضعة",
              statusFr: "Allaitante",
            })
          : a
      ),
    ];

    const lineageAr = fatherId
      ? `المولود ${childId} يتبع الأم ${dam.id} والأب ${fatherId}`
      : `المولود ${childId} يتبع الأم ${dam.id} (الأب غير محدد)`;
    const lineageFr = fatherId
      ? `Nouveau-né ${childId} : mère ${dam.id}, père ${fatherId}`
      : `Nouveau-né ${childId} : mère ${dam.id}`;

    commitState({
      ...state,
      animals: updatedAnimals,
      activities: pushActivity(
        state,
        "🍼",
        "تسجيل ولادة وربط النسب",
        "Naissance & filiation enregistrées",
        lineageAr,
        lineageFr
      ),
    });

    return { childId, motherId: dam.id, fatherId };
  };

  const recordSale = (animalId: string, priceMillimes: bigint, note?: string) => {
    const target = state.animals.find((a) => a.id.toUpperCase() === animalId.toUpperCase());
    if (!target || target.sold || target.dead) return false;
    const today = new Date().toISOString().slice(0, 10);
    const saleTitle = note?.trim() || `بيع ${target.nameAr} (${target.id})`;

    commitState({
      ...state,
      animals: state.animals.map((a) =>
        a.id === target.id
          ? sanitizeAnimal({
              ...a,
              sold: true,
              dead: false,
              pregnant: false,
              weaned: true,
              matingDate: undefined,
              matingMaleId: undefined,
              statusAr: "مُباع",
              statusFr: "Vendu",
            })
          : a
      ),
      transactions: [
        {
          id: `tx-${Date.now()}`,
          date: today,
          kind: "income",
          title: saleTitle,
          millimes: priceMillimes.toString(),
        },
        ...state.transactions,
      ],
      activities: pushActivity(
        state,
        "🏷️",
        "تسجيل بيع حيوان",
        "Vente d'animal enregistrée",
        `${target.nameAr} (${target.id}) — ${priceMillimes.toString()} مليم`,
        `${target.nameFr} (${target.id}) — ${priceMillimes.toString()} millimes`
      ),
    });
    return true;
  };

  const recordDeath = (animalId: string, reason?: string) => {
    const target = state.animals.find((a) => a.id.toUpperCase() === animalId.toUpperCase());
    if (!target || target.sold || target.dead) return false;
    const reasonText = reason?.trim() || "نفوق مسجل";

    commitState({
      ...state,
      animals: state.animals.map((a) =>
        a.id === target.id
          ? sanitizeAnimal({
              ...a,
              dead: true,
              sold: false,
              pregnant: false,
              weaned: true,
              matingDate: undefined,
              matingMaleId: undefined,
              statusAr: "نافق",
              statusFr: "Décédé",
              lastHealthAr: reasonText,
              lastHealthFr: reasonText,
            })
          : a
      ),
      activities: pushActivity(
        state,
        "⚠️",
        "تسجيل حالة نفوق",
        "Décès enregistré",
        `${target.nameAr} (${target.id}) — ${reasonText}`,
        `${target.nameFr} (${target.id}) — ${reasonText}`
      ),
    });
    return true;
  };

  const addHealthLog = (animalId: string, note: string) => {
    const today = new Date().toISOString().slice(0, 10);
    commitState({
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
    commitState({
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
    commitState({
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
    commitState({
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

  const loginFarmer = (account: FarmerAccount, options?: { cleanStart?: boolean }) => {
    if (options?.cleanStart) {
      commitState({
        ...state,
        animals: [],
        healthLogs: [],
        feedStock: [],
        transactions: [],
        activities: [
          {
            id: `act-${Date.now()}`,
            icon: "🌱",
            titleAr: "إنشاء مزرعة جديدة",
            titleFr: "Nouvelle ferme créée",
            detailAr: `مرحباً بك في ${account.farmName} — سجلك جاهز للإدخال`,
            detailFr: `Bienvenue dans ${account.farmName} — registre prêt`,
            timeAr: "الآن",
            timeFr: "À l'instant",
          },
        ],
        farmerAccount: account,
      });
      return;
    }
    writeState({
      ...state,
      farmerAccount: account,
    });
  };

  const logoutFarmer = () => {
    writeState({
      ...state,
      farmerAccount: null,
    });
  };

  const unlockAdmin = (pin: string) => {
    const expectedPin = (process.env.NEXT_PUBLIC_ADMIN_PIN || "").trim(); const ok = Boolean(expectedPin) && pin.trim() === expectedPin;
    if (ok) {
      writeState({
        ...state,
        adminUnlocked: true,
      });
    }
    return ok;
  };

  const lockAdmin = () => {
    writeState({
      ...state,
      adminUnlocked: false,
    });
  };

  const addVetByAdmin = (vet: Omit<VetDirectoryItem, "id">) => {
    const created: VetDirectoryItem = {
      ...vet,
      id: `v-${Date.now()}`,
    };
    writeState({
      ...state,
      vets: [created, ...state.vets],
    });
  };

  const removeVetByAdmin = (id: string) => {
    writeState({
      ...state,
      vets: state.vets.filter((v) => v.id !== id),
    });
  };

  const exportSnapshotJson = () => JSON.stringify(state, null, 2);

  const importSnapshotJson = (raw: string): boolean => {
    try {
      const next = parseAndSanitizeState(raw);
      if (!Array.isArray(next.animals)) return false;
      commitState(next);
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
        syncingCloud,
        addAnimal,
        addAnimalsBulk,
        updateAnimal,
        recordMating,
        recordBirthFromDam,
        recordSale,
        recordDeath,
        addHealthLog,
        consumeFeed,
        restockFeed,
        addTransaction,
        loginFarmer,
        logoutFarmer,
        unlockAdmin,
        lockAdmin,
        addVetByAdmin,
        removeVetByAdmin,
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