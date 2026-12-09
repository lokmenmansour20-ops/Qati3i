"use client";

import React, { useState } from "react";
import { useApp } from "@/components/AppProvider";
import { useFarm } from "@/components/FarmDataProvider";

export default function FeedingPage() {
  const { lang, t } = useApp();
  const { feedStock, consumeFeed, restockFeed } = useFarm();
  const [amountKg, setAmountKg] = useState(25);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t("الأعلاف والمخزون", "Aliments & Stock")}</h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {t(
            "متابعة الكميات المتاحة وخصم الاستهلاك مع تنبيه تلقائي عند انخفاض المخزون عن الحد الأدنى.",
            "Suivi du stock et déduction de consommation avec alerte sous le seuil minimum."
          )}
        </p>
      </div>

      <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-xs dark:border-slate-800 dark:bg-slate-900">
        <label className="font-semibold">{t("الكمية (كغ):", "Quantité (kg) :")}</label>
        <input
          type="number"
          min={1}
          value={amountKg}
          onChange={(e) => setAmountKg(Number(e.target.value) || 1)}
          className="w-28 rounded-xl border border-slate-300 bg-transparent px-3 py-1.5 dark:border-slate-700"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {feedStock.map((it) => {
          const isLow = it.qtyKg <= it.minKg;
          return (
            <div
              key={it.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold">{lang === "ar" ? it.nameAr : it.nameFr}</h2>
                {isLow && (
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900 dark:bg-amber-950 dark:text-amber-300">
                    {t("منخفض", "Stock bas")}
                  </span>
                )}
              </div>
              <div className="mt-2 text-2xl font-bold text-[#14532D] dark:text-green-400">
                {it.qtyKg} {t("كغ", "kg")}
              </div>
              <div className="mt-1 text-xs text-slate-500">
                {t(`الحد الأدنى للتنبيه: ${it.minKg} كغ`, `Seuil minimum : ${it.minKg} kg`)}
              </div>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => consumeFeed(it.id, amountKg)}
                  className="rounded-xl bg-[#D97706] px-3.5 py-2 text-xs font-bold text-white"
                >
                  {t(`- خصم ${amountKg} كغ`, `- Consommer ${amountKg} kg`)}
                </button>
                <button
                  type="button"
                  onClick={() => restockFeed(it.id, amountKg)}
                  className="rounded-xl bg-[#16A34A] px-3.5 py-2 text-xs font-bold text-white"
                >
                  {t(`+ إضافة ${amountKg} كغ`, `+ Ajouter ${amountKg} kg`)}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}