"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { useFarm } from "@/components/FarmDataProvider";

export default function HealthPage() {
  const { lang, t } = useApp();
  const { vets, healthLogs, addHealthLog } = useFarm();
  const [selectedGov, setSelectedGov] = useState("all");
  const [animalTag, setAnimalTag] = useState("Q-0001");
  const [note, setNote] = useState("");

  const governorates = Array.from(new Set(vets.map((v) => v.governorateAr)));

  const filteredVets = vets.filter(
    (v) => selectedGov === "all" || v.governorateAr === selectedGov
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim()) return;
    addHealthLog(animalTag.trim().toUpperCase() || "Q-0001", note.trim());
    setNote("");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {t("الصحة ودليل البياطرة المعتمد", "Santé & Annuaire Vétérinaires")}
          </h1>
          <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-400">
            {t(
              "تسجيل العلاجات واللقاحات لحيواناتك، والاتصال المباشر بالأطباء البياطرة المعتمدين في ولايتك.",
              "Enregistrez les soins de vos animaux et appelez directement les vétérinaires référencés dans votre gouvernorat."
            )}
          </p>
        </div>

        <Link
          href="/admin"
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
        >
          {t("إدارة الدليل", "Admin")}
        </Link>
      </div>

      <form
        onSubmit={handleAdd}
        className="grid gap-3 rounded-2xl border border-slate-300 bg-white p-4 shadow-xs sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900"
      >
        <input
          type="text"
          value={animalTag}
          onChange={(e) => setAnimalTag(e.target.value)}
          placeholder={t("معرّف الحيوان", "ID animal")}
          className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        />
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={t("العلاج أو اللقاح وموعد الجرعة القادمة", "Soin, vaccin ou rappel")}
          className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        />
        <button
          type="submit"
          className="rounded-xl bg-[#14532D] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#16A34A]"
        >
          {t("+ إضافة سجل صحي", "+ Ajouter soin")}
        </button>
      </form>

      <div className="space-y-2">
        {healthLogs.map((l) => (
          <div
            key={l.id}
            className="flex items-center justify-between rounded-2xl border border-slate-300 bg-white p-3.5 text-xs shadow-xs dark:border-slate-800 dark:bg-slate-900"
          >
            <div>
              <span className="font-extrabold text-[#14532D] dark:text-green-400">[{l.animalId}]</span>{" "}
              <span className="font-medium text-slate-800 dark:text-slate-200">
                {lang === "ar" ? l.noteAr : l.noteFr}
              </span>
            </div>
            <span className="text-[11px] font-medium text-slate-500">{l.date}</span>
          </div>
        ))}
      </div>

      <section className="space-y-4 rounded-2xl border border-slate-300 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              {t("دليل الأطباء البياطرة حسب الولاية", "Annuaire des vétérinaires par gouvernorat")}
            </h2>
            <p className="mt-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-400">
              {t(
                "أرقام التواصل حسب المنطقة — اختر الولاية واضغط للاتصال المباشر.",
                "Contacts par région — filtrez par gouvernorat pour appeler."
              )}
            </p>
          </div>

          <select
            value={selectedGov}
            onChange={(e) => setSelectedGov(e.target.value)}
            className="rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="all">{t("جميع الولايات", "Tous les gouvernorats")}</option>
            {governorates.map((gov) => {
              const sample = vets.find((x) => x.governorateAr === gov);
              return (
                <option key={gov} value={gov}>
                  {lang === "ar" ? gov : sample?.governorateFr || gov}
                </option>
              );
            })}
          </select>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredVets.map((v) => (
            <div
              key={v.id}
              className="flex flex-col justify-between rounded-xl border border-slate-300 bg-slate-50 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-800/60"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold text-slate-900 dark:text-white">
                    {lang === "ar" ? v.nameAr : v.nameFr}
                  </span>
                  <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-[10px] font-bold text-[#14532D] dark:bg-green-950 dark:text-green-300">
                    {lang === "ar" ? v.governorateAr : v.governorateFr}
                  </span>
                </div>
                <div className="mt-1 text-slate-600 dark:text-slate-400">
                  {lang === "ar" ? v.cityAr : v.cityFr}
                </div>
              </div>

              <a
                href={`tel:${v.phone.replace(/\s+/g, "")}`}
                dir="ltr"
                className="mt-3 inline-flex items-center justify-center rounded-xl bg-[#14532D] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#16A34A]"
              >
                📞 {v.phone}
              </a>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}