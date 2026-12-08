"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";

interface BreedingItem {
  id: string;
  animalId: string;
  animalNameAr: string;
  animalNameFr: string;
  stageAr: string;
  stageFr: string;
  remainingAr: string;
  remainingFr: string;
  weaned?: boolean;
}

const initialItems: BreedingItem[] = [
  {
    id: "b1",
    animalId: "Q-0001",
    animalNameAr: "نعجة 01",
    animalNameFr: "Brebis 01",
    stageAr: "حامل — عد تنازلي للإنجاب",
    stageFr: "Gestante — mise bas proche",
    remainingAr: "متبقي 4 أيام",
    remainingFr: "Dans 4 jours",
  },
  {
    id: "b2",
    animalId: "Q-0102",
    animalNameAr: "حمل 102",
    animalNameFr: "Agneau 102",
    stageAr: "قرب موعد الفطام",
    stageFr: "Sevrage proche",
    remainingAr: "متبقي يومان",
    remainingFr: "Dans 2 jours",
    weaned: false,
  },
  {
    id: "b3",
    animalId: "Q-0018",
    animalNameAr: "أنثى 18",
    animalNameFr: "Femelle 18",
    stageAr: "وصول عمر / وقت التزاوج",
    stageFr: "Âge / fenêtre de saillie",
    remainingAr: "جاهزة للمتابعة",
    remainingFr: "À surveiller",
  },
];

export default function BreedingPage() {
  const { lang, t } = useApp();
  const [items, setItems] = useState<BreedingItem[]>(initialItems);
  const [newAnimalId, setNewAnimalId] = useState("");
  const [matingDate, setMatingDate] = useState("2026-12-08");
  const [gestationDays, setGestationDays] = useState(150);

  const handleAddMating = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAnimalId.trim()) return;
    const idClean = newAnimalId.trim().toUpperCase();
    const record: BreedingItem = {
      id: `b-${Date.now()}`,
      animalId: idClean,
      animalNameAr: `حيوان ${idClean}`,
      animalNameFr: `Animal ${idClean}`,
      stageAr: `تزاوج مسجل (${matingDate})`,
      stageFr: `Saillie (${matingDate})`,
      remainingAr: `متبقي للإنجاب ~${gestationDays} يوماً`,
      remainingFr: `Mise bas dans ~${gestationDays} j`,
    };
    setItems((prev) => [record, ...prev]);
    setNewAnimalId("");
  };

  const handleWean = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              weaned: true,
              stageAr: "تم الفطام",
              stageFr: "Sevré",
              remainingAr: "مكتمل",
              remainingFr: "Terminé",
            }
          : item
      )
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">
          {t("التكاثر والمواليد والفطام", "Reproduction, Naissances & Sevrage")}
        </h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {t(
            "متابعة وصول عمر ووقت التزاوج، العد التنازلي للإنجاب، تسجيل المواليد، ومواعيد الفطام.",
            "Suivi de l'âge/fenêtre de reproduction, compte à rebours, naissances et sevrage."
          )}
        </p>
      </div>

      {/* نموذج سريع لتسجيل تزاوج وحساب العد التنازلي للإنجاب */}
      <form
        onSubmit={handleAddMating}
        className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-900"
      >
        <input
          type="text"
          value={newAnimalId}
          onChange={(e) => setNewAnimalId(e.target.value)}
          placeholder={t("معرف الحيوان (مثال: Q-0021)", "ID animal (ex: Q-0021)")}
          className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-xs dark:border-slate-700"
        />
        <input
          type="date"
          value={matingDate}
          onChange={(e) => setMatingDate(e.target.value)}
          className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-xs dark:border-slate-700"
        />
        <input
          type="number"
          min={30}
          max={400}
          value={gestationDays}
          onChange={(e) => setGestationDays(Number(e.target.value) || 150)}
          placeholder={t("مدة الحمل بالأيام", "Durée gestation (j)")}
          className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-xs dark:border-slate-700"
        />
        <button
          type="submit"
          className="rounded-xl bg-[#14532D] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#16A34A]"
        >
          {t("+ تسجيل تزاوج وحساب الموعد", "+ Enregistrer saillie")}
        </button>
      </form>

      {/* قائمة المتابعات */}
      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
          >
            <div>
              <div className="flex items-center gap-2">
                <Link
                  href={`/animals/${item.animalId}`}
                  className="text-sm font-bold text-[#14532D] hover:underline dark:text-green-400"
                >
                  {lang === "ar" ? item.animalNameAr : item.animalNameFr} ({item.animalId})
                </Link>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900 dark:bg-amber-950 dark:text-amber-300">
                  {lang === "ar" ? item.remainingAr : item.remainingFr}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                {lang === "ar" ? item.stageAr : item.stageFr}
              </p>
            </div>

            {typeof item.weaned === "boolean" && !item.weaned && (
              <button
                type="button"
                onClick={() => handleWean(item.id)}
                className="rounded-xl bg-[#16A34A] px-3 py-1.5 text-xs font-bold text-white"
              >
                {t("تأكيد الفطام", "Confirmer sevrage")}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
