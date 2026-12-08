"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { useFarm } from "@/components/FarmDataProvider";

export default function BreedingPage() {
  const { lang, t } = useApp();
  const { animals, updateAnimal } = useFarm();
  const [selectedId, setSelectedId] = useState("");
  const [matingDate, setMatingDate] = useState("2026-12-08");
  const [gestationDays, setGestationDays] = useState(150);

  const females = animals.filter((a) => a.gender === "female");
  const tracked = animals.filter((a) => a.pregnant || a.weaned === false);

  const handleAddMating = (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = (selectedId || females[0]?.id || "").toUpperCase();
    if (!targetId) return;
    updateAnimal(targetId, {
      pregnant: true,
      matingDate,
      gestationDays,
      statusAr: "حامل",
      statusFr: "Gestante",
    });
    setSelectedId("");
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
            "Suivi de la reproduction, compte à rebours de mise bas, naissances et sevrage."
          )}
        </p>
      </div>

      <form
        onSubmit={handleAddMating}
        className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-900"
      >
        <select
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-xs dark:border-slate-700"
        >
          <option value="">{t("اختر الأنثى...", "Choisir femelle...")}</option>
          {females.map((f) => (
            <option key={f.id} value={f.id}>
              {f.id} — {lang === "ar" ? f.nameAr : f.nameFr}
            </option>
          ))}
        </select>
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
          className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-xs dark:border-slate-700"
        />
        <button
          type="submit"
          className="rounded-xl bg-[#14532D] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#16A34A]"
        >
          {t("+ تسجيل تزاوج وحساب الموعد", "+ Enregistrer saillie")}
        </button>
      </form>

      <div className="space-y-3">
        {tracked.map((item) => (
          <div
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
          >
            <div>
              <div className="flex items-center gap-2">
                <Link
                  href={`/animals/${item.id}`}
                  className="text-sm font-bold text-[#14532D] hover:underline dark:text-green-400"
                >
                  {lang === "ar" ? item.nameAr : item.nameFr} ({item.id})
                </Link>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900 dark:bg-amber-950 dark:text-amber-300">
                  {item.pregnant
                    ? t(`حمل (${item.gestationDays ?? 150} يوم)`, `Gestation (${item.gestationDays ?? 150} j)`)
                    : t("قرب الفطام", "Sevrage proche")}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                {item.pregnant
                  ? t(`تاريخ التزاوج: ${item.matingDate ?? "—"}`, `Date saillie : ${item.matingDate ?? "—"}`)
                  : t("جاهز لتأكيد الفطام", "Prêt pour confirmation du sevrage")}
              </p>
            </div>

            {item.weaned === false && (
              <button
                type="button"
                onClick={() =>
                  updateAnimal(item.id, { weaned: true, statusAr: "مفطوم", statusFr: "Sevré" })
                }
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