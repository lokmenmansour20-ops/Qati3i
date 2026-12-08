"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { useFarm } from "@/components/FarmDataProvider";

export default function AnimalsPage() {
  const { lang, t } = useApp();
  const { animals, addAnimal } = useFarm();

  const [query, setQuery] = useState("");
  const [speciesFilter, setSpeciesFilter] = useState("all");
  const [showAdd, setShowAdd] = useState(false);

  const [newId, setNewId] = useState("");
  const [newName, setNewName] = useState("");
  const [newSpecies, setNewSpecies] = useState<"sheep" | "goat" | "cattle">("sheep");
  const [newBreed, setNewBreed] = useState("برقي");
  const [newGender, setNewGender] = useState<"female" | "male">("female");
  const [newMotherId, setNewMotherId] = useState("");
  const [newFatherId, setNewFatherId] = useState("");

  const filtered = useMemo(() => {
    return animals.filter((a) => {
      const matchesSpecies =
        speciesFilter === "all" ||
        (speciesFilter === "sheep" && a.speciesAr === "أغنام") ||
        (speciesFilter === "goat" && a.speciesAr === "ماعز") ||
        (speciesFilter === "cattle" && a.speciesAr === "أبقار");
      const q = query.trim().toLowerCase();
      if (!q) return matchesSpecies;
      return (
        matchesSpecies &&
        (a.id.toLowerCase().includes(q) ||
          a.nameAr.toLowerCase().includes(q) ||
          a.nameFr.toLowerCase().includes(q) ||
          a.breedAr.toLowerCase().includes(q))
      );
    });
  }, [animals, query, speciesFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = (newId.trim() || `Q-${(animals.length + 105).toString().padStart(4, "0")}`).toUpperCase();
    const speciesMap = {
      sheep: { ar: "أغنام", fr: "Ovins" },
      goat: { ar: "ماعز", fr: "Caprins" },
      cattle: { ar: "أبقار", fr: "Bovins" },
    };
    const sp = speciesMap[newSpecies];
    addAnimal({
      id: cleanId,
      nameAr: newName.trim() || `حيوان ${cleanId}`,
      nameFr: newName.trim() || `Animal ${cleanId}`,
      speciesAr: sp.ar,
      speciesFr: sp.fr,
      breedAr: newBreed.trim() || "محلي",
      breedFr: newBreed.trim() || "Locale",
      gender: newGender,
      birthDate: new Date().toISOString().slice(0, 10),
      statusAr: "سليم",
      statusFr: "Sain",
      motherId: newMotherId.trim().toUpperCase() || undefined,
      fatherId: newFatherId.trim().toUpperCase() || undefined,
      pregnant: false,
    });
    setNewId("");
    setNewName("");
    setNewMotherId("");
    setNewFatherId("");
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t("سجل الحيوانات", "Registre des animaux")}</h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {t(
              "اضغط على أي حيوان لفتح بطاقته الفردية ومتابعة التكاثر، النسب، والعلاجات.",
              "Cliquez sur un animal pour ouvrir sa fiche individuelle."
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd((s) => !s)}
          className="rounded-xl bg-[#14532D] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#16A34A]"
        >
          {showAdd ? t("إغلاق النموذج", "Fermer") : t("+ إضافة حيوان", "+ Ajouter animal")}
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleCreate}
          className="grid gap-3 rounded-2xl border border-green-300 bg-white p-4 sm:grid-cols-3 dark:border-green-900 dark:bg-slate-900"
        >
          <input
            type="text"
            value={newId}
            onChange={(e) => setNewId(e.target.value)}
            placeholder={t("رقم الوسم (مثال: Q-0250)", "Numéro boucle (ex: Q-0250)")}
            className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-xs dark:border-slate-700"
          />
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder={t("الاسم / الوصف", "Nom / Désignation")}
            className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-xs dark:border-slate-700"
          />
          <select
            value={newSpecies}
            onChange={(e) => setNewSpecies(e.target.value as "sheep" | "goat" | "cattle")}
            className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-xs dark:border-slate-700"
          >
            <option value="sheep">{t("أغنام", "Ovins")}</option>
            <option value="goat">{t("ماعز", "Caprins")}</option>
            <option value="cattle">{t("أبقار", "Bovins")}</option>
          </select>
          <input
            type="text"
            value={newBreed}
            onChange={(e) => setNewBreed(e.target.value)}
            placeholder={t("السلالة", "Race")}
            className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-xs dark:border-slate-700"
          />
          <select
            value={newGender}
            onChange={(e) => setNewGender(e.target.value as "female" | "male")}
            className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-xs dark:border-slate-700"
          >
            <option value="female">{t("أنثى", "Femelle")}</option>
            <option value="male">{t("ذكر", "Mâle")}</option>
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={newMotherId}
              onChange={(e) => setNewMotherId(e.target.value)}
              placeholder={t("معرف الأم", "ID Mère")}
              className="rounded-xl border border-slate-300 bg-transparent px-2.5 py-2 text-xs dark:border-slate-700"
            />
            <input
              type="text"
              value={newFatherId}
              onChange={(e) => setNewFatherId(e.target.value)}
              placeholder={t("معرف الأب", "ID Père")}
              className="rounded-xl border border-slate-300 bg-transparent px-2.5 py-2 text-xs dark:border-slate-700"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-[#16A34A] px-4 py-2 text-xs font-bold text-white sm:col-span-3"
          >
            {t("حفظ الحيوان في السجل", "Enregistrer l'animal")}
          </button>
        </form>
      )}

      {/* شريط البحث والتصفية */}
      <div className="flex flex-wrap gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("ابحث بالوسم أو الاسم أو السلالة...", "Rechercher par ID, nom ou race...")}
          className="min-w-[200px] flex-1 rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-xs dark:border-slate-700"
        />
        <select
          value={speciesFilter}
          onChange={(e) => setSpeciesFilter(e.target.value)}
          className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-xs dark:border-slate-700"
        >
          <option value="all">{t("كل الأنواع", "Toutes espèces")}</option>
          <option value="sheep">{t("أغنام", "Ovins")}</option>
          <option value="goat">{t("ماعز", "Caprins")}</option>
          <option value="cattle">{t("أبقار", "Bovins")}</option>
        </select>
      </div>

      {/* جدول القطيع */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-start text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
            <tr>
              <th className="p-3.5 text-start">{t("المعرف", "ID")}</th>
              <th className="p-3.5 text-start">{t("الاسم", "Nom")}</th>
              <th className="p-3.5 text-start">{t("النوع / السلالة", "Espèce / Race")}</th>
              <th className="p-3.5 text-start">{t("الجنس", "Sexe")}</th>
              <th className="p-3.5 text-start">{t("الحالة", "Statut")}</th>
              <th className="p-3.5 text-start">{t("البطاقة", "Fiche")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {filtered.map((a) => (
              <tr key={a.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                <td className="p-3.5 font-bold text-[#14532D] dark:text-green-400">
                  <Link href={`/animals/${a.id}`} className="hover:underline">
                    {a.id}
                  </Link>
                </td>
                <td className="p-3.5 font-medium">{lang === "ar" ? a.nameAr : a.nameFr}</td>
                <td className="p-3.5 text-slate-500">
                  {lang === "ar" ? `${a.speciesAr} — ${a.breedAr}` : `${a.speciesFr} — ${a.breedFr}`}
                </td>
                <td className="p-3.5">{a.gender === "female" ? t("أنثى", "Femelle") : t("ذكر", "Mâle")}</td>
                <td className="p-3.5">
                  <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-[11px] font-semibold text-[#14532D] dark:bg-green-950 dark:text-green-300">
                    {lang === "ar" ? a.statusAr : a.statusFr}
                  </span>
                </td>
                <td className="p-3.5">
                  <Link
                    href={`/animals/${a.id}`}
                    className="rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-slate-700 hover:bg-[#14532D] hover:text-white dark:bg-slate-800 dark:text-slate-200"
                  >
                    {t("فتح البطاقة", "Ouvrir")}
                  </Link>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-500">
                  {t("لا توجد حيوانات مطابقة للبحث.", "Aucun animal trouvé.")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}