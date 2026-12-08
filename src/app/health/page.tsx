"use client";

import React, { useState } from "react";
import { useApp } from "@/components/AppProvider";

interface VetContact {
  id: string;
  nameAr: string;
  nameFr: string;
  regionAr: string;
  regionFr: string;
  phone: string;
}

const vets: VetContact[] = [
  { id: "v1", nameAr: "د. كريم المنصوري", nameFr: "Dr Karim Mansouri", regionAr: "تطاوين", regionFr: "Tataouine", phone: "+216 75 840 112" },
  { id: "v2", nameAr: "د. سلمى بن عمر", nameFr: "Dr Salma Ben Omar", regionAr: "مدنين", regionFr: "Médenine", phone: "+216 75 642 309" },
  { id: "v3", nameAr: "د. أنيس الجلاصي", nameFr: "Dr Anis Jlassi", regionAr: "قابس", regionFr: "Gabès", phone: "+216 75 270 455" },
];

export default function HealthPage() {
  const { lang, t } = useApp();
  const [regionFilter, setRegionFilter] = useState("");
  const [animalTag, setAnimalTag] = useState("Q-0001");
  const [note, setNote] = useState("");
  const [logs, setLogs] = useState([
    { id: "h1", tag: "Q-0001", textAr: "لقاح وقائي موسمي — موعد التذكير بعد 90 يوماً", textFr: "Vaccin saisonnier — rappel dans 90 j" },
  ]);

  const filteredVets = vets.filter((v) => {
    if (!regionFilter.trim()) return true;
    const q = regionFilter.trim().toLowerCase();
    return v.regionAr.toLowerCase().includes(q) || v.regionFr.toLowerCase().includes(q);
  });

  const addLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim()) return;
    setLogs((prev) => [
      { id: `h-${Date.now()}`, tag: animalTag.trim().toUpperCase() || "Q-0001", textAr: note.trim(), textFr: note.trim() },
      ...prev,
    ]);
    setNote("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t("الصحة ودليل البياطرة", "Santé & Annuaire Vétérinaires")}</h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {t(
            "تسجيل العلاجات واللقاحات ومواعيد الجرعات القادمة، مع دليل مرجعي لأرقام البياطرة حسب المنطقة.",
            "Suivi des soins/vaccins et rappels, avec annuaire téléphonique des vétérinaires par région."
          )}
        </p>
      </div>

      <form onSubmit={addLog} className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900">
        <input
          type="text"
          value={animalTag}
          onChange={(e) => setAnimalTag(e.target.value)}
          placeholder={t("معرف الحيوان", "ID animal")}
          className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-xs dark:border-slate-700"
        />
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={t("العلاج أو اللقاح وموعد الجرعة القادمة", "Soin, vaccin ou rappel")}
          className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-xs dark:border-slate-700"
        />
        <button type="submit" className="rounded-xl bg-[#14532D] px-4 py-2 text-xs font-bold text-white">
          {t("+ إضافة سجل صحي", "+ Ajouter soin")}
        </button>
      </form>

      <div className="space-y-2">
        {logs.map((l) => (
          <div key={l.id} className="rounded-2xl border border-slate-200 bg-white p-3.5 text-xs dark:border-slate-800 dark:bg-slate-900">
            <span className="font-bold text-[#16A34A]">[{l.tag}]</span>{" "}
            <span>{lang === "ar" ? l.textAr : l.textFr}</span>
          </div>
        ))}
      </div>

      <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold">{t("دليل البياطرة حسب المنطقة", "Vétérinaires par région")}</h2>
          <input
            type="text"
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            placeholder={t("ابحث بالمنطقة...", "Filtrer par région...")}
            className="rounded-xl border border-slate-300 bg-transparent px-3 py-1.5 text-xs dark:border-slate-700"
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {filteredVets.map((v) => (
            <div key={v.id} className="rounded-xl border border-slate-200 p-3 text-xs dark:border-slate-800">
              <div className="font-bold">{lang === "ar" ? v.nameAr : v.nameFr}</div>
              <div className="mt-0.5 text-slate-500">{lang === "ar" ? v.regionAr : v.regionFr}</div>
              <a href={`tel:${v.phone.replace(/\s+/g, "")}`} className="mt-2 inline-block font-semibold text-[#16A34A] hover:underline">
                📞 {v.phone}
              </a>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}