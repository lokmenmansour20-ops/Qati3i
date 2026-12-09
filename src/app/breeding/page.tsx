"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { useFarm } from "@/components/FarmDataProvider";
import { computeAnimalLifecycle } from "@/lib/speciesRules";

export default function BreedingPage() {
  const { lang, t } = useApp();
  const { animals, updateAnimal, recordMating, recordBirthFromDam, resetDemoData } = useFarm();
  const [selectedFemaleId, setSelectedFemaleId] = useState("");
  const [selectedMaleId, setSelectedMaleId] = useState("");
  const [matingDate, setMatingDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [birthGender, setBirthGender] = useState<"female" | "male">("female");
  const [lastBirthNotice, setLastBirthNotice] = useState<string>("");
  const [banner, setBanner] = useState("");
  const [bannerError, setBannerError] = useState(false);

  const activeAnimals = animals.filter((a) => !a.sold && !a.dead);

  const eligibleFemales = activeAnimals.filter((a) => {
    if (a.gender !== "female" || a.pregnant || a.weaned === false) return false;
    const life = computeAnimalLifecycle({
      speciesAr: a.speciesAr,
      birthDate: a.birthDate,
      pregnant: a.pregnant,
      matingDate: a.matingDate,
      weaned: a.weaned,
    });
    return life.isBreedingReady;
  });

  const males = activeAnimals.filter((a) => a.gender === "male" && a.weaned !== false);

  const enriched = activeAnimals
    .map((animal) => ({
      animal,
      life: computeAnimalLifecycle({
        speciesAr: animal.speciesAr,
        birthDate: animal.birthDate,
        pregnant: animal.pregnant,
        matingDate: animal.matingDate,
        weaned: animal.weaned,
      }),
    }))
    .filter(
      ({ animal, life }) =>
        animal.pregnant ||
        (!animal.pregnant && animal.weaned === false) ||
        (animal.gender === "female" && !animal.pregnant && animal.weaned !== false && life.isBreedingReady)
    );

  const handleAddMating = (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = (selectedFemaleId || eligibleFemales[0]?.id || "").toUpperCase();
    if (!targetId) {
      setBannerError(true);
      setBanner(t("لا توجد أنثى مؤهلة للتزاوج حالياً.", "Aucune femelle éligible à la saillie."));
      return;
    }
    const sireId = (selectedMaleId || males[0]?.id || "").toUpperCase() || undefined;
    const res = recordMating(targetId, sireId, matingDate);
    setBannerError(!res.ok);
    setBanner(lang === "ar" ? res.reasonAr : res.reasonFr);
  };

  const handleBirthClick = (damId: string, chosenGender?: "female" | "male") => {
    const effectiveGender = chosenGender ?? birthGender;
    const res = recordBirthFromDam(damId, effectiveGender);
    if (res) {
      const genderLabel =
        effectiveGender === "male"
          ? t("ذكر", "Mâle")
          : t("أنثى", "Femelle");
      setLastBirthNotice(
        t(
          `تم تسجيل ولادة المولود ${res.childId} بجنس: ${genderLabel} (الأم: ${res.motherId})`,
          `Naissance enregistrée : ${res.childId} — Sexe : ${genderLabel} (Mère : ${res.motherId})`
        )
      );
    }
    if (!res) return;
    setBannerError(false);
    setBanner(
      t(
        `تم تسجيل المولود ${res.childId} — يتبع الأم (${res.motherId}) والأب (${res.fatherId ?? "غير مسجل"}).`,
        `Nouveau-né ${res.childId} enregistré — Mère : ${res.motherId}, Père : ${res.fatherId ?? "Non défini"}.`
      )
    );
  };

  const handleConfirmWeaning = (animalId: string) => {
    updateAnimal(animalId, {
      weaned: true,
      pregnant: false,
      statusAr: "مفطوم",
      statusFr: "Sevré",
    });
    setBannerError(false);
    setBanner(t(`تم تأكيد فطام ${animalId} بنجاح.`, `Sevrage confirmé pour ${animalId}.`));
  };

  return (
    <div className="space-y-6">
      {lastBirthNotice && (
        <div className="rounded-xl border border-emerald-400 bg-emerald-50 px-4 py-2.5 text-xs font-extrabold text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
          {lastBirthNotice}
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {t("التكاثر والمواليد والفطام", "Reproduction, Naissances & Sevrage")}
          </h1>
          <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-400">
            {t(
              "كل مرحلة مستقلة بذاتها: المولود له فطام فقط، والأنثى الحامل لا يُسجَّل فوقها تزاوج ثانٍ حتى تلد.",
              "Chaque étape est distincte : sevrage pour le jeune, et pas de double saillie sur femelle gestante."
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            resetDemoData();
            setBannerError(false);
            setBanner(t("تم تنظيف وتصحيح بيانات المتابعة.", "Données de suivi nettoyées."));
          }}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          {t("↻ تصحيح السجل", "↻ Réinitialiser")}
        </button>
      </div>

      {banner && (
        <div
          className={`rounded-2xl border px-4 py-3 text-xs font-bold ${
            bannerError
              ? "border-amber-400 bg-amber-50 text-amber-950 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
              : "border-green-400 bg-green-50 text-[#14532D] dark:border-green-800 dark:bg-green-950/50 dark:text-green-300"
          }`}
        >
          {banner}
        </div>
      )}

      <form
        onSubmit={handleAddMating}
        className="grid gap-3 rounded-2xl border border-slate-300 bg-white p-4 shadow-xs sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-900"
      >
        <select
          value={selectedFemaleId}
          onChange={(e) => setSelectedFemaleId(e.target.value)}
          className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        >
          <option value="">{t("اختر أنثى مؤهلة للتزاوج...", "Choisir femelle éligible...")}</option>
          {eligibleFemales.map((f) => (
            <option key={f.id} value={f.id}>
              {f.id} — {lang === "ar" ? f.nameAr : f.nameFr}
            </option>
          ))}
        </select>

        <select
          value={selectedMaleId}
          onChange={(e) => setSelectedMaleId(e.target.value)}
          className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        >
          <option value="">{t("اختر الذكر (اختياري)...", "Choisir mâle...")}</option>
          {males.map((m) => (
            <option key={m.id} value={m.id}>
              {m.id} — {lang === "ar" ? m.nameAr : m.nameFr}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={matingDate}
          onChange={(e) => setMatingDate(e.target.value)}
          className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        />

        <button
          type="submit"
          className="rounded-xl bg-[#14532D] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#16A34A]"
        >
          {t("+ تسجيل التزاوج", "+ Enregistrer saillie")}
        </button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs dark:border-slate-800 dark:bg-slate-900/60">
        <span className="font-bold text-slate-700 dark:text-slate-300">
          {t("جنس المولود عند تسجيل الولادة:", "Sexe à la naissance :")}
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setBirthGender("female")}
            className={`rounded-lg px-3 py-1.5 font-bold ${
              birthGender === "female"
                ? "bg-[#14532D] text-white"
                : "border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            {t("أنثى", "Femelle")}
          </button>
          <button
            type="button"
            onClick={() => setBirthGender("male")}
            className={`rounded-lg px-3 py-1.5 font-bold ${
              birthGender === "male"
                ? "bg-[#14532D] text-white"
                : "border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            {t("ذكر", "Mâle")}
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {enriched.map(({ animal, life }) => {
          const isPregnantNow = animal.pregnant;
          const isPreWeaningOnly = !animal.pregnant && animal.weaned === false;

          let badgeAr = "";
          let badgeFr = "";
          let detailAr = "";
          let detailFr = "";

          if (isPregnantNow && life.expectedBirthDate !== undefined && life.daysUntilBirth !== undefined) {
            const d = life.daysUntilBirth;
            const matingsCount = animal.matingHistory?.length || 1;
            badgeAr =
              d > 0
                ? `حامل • متبقي للولادة: ${d} يوم`
                : d === 0
                  ? "حامل • موعد الولادة اليوم"
                  : `حامل • تجاوز الموعد بـ ${Math.abs(d)} يوم`;
            badgeFr =
              d > 0
                ? `Gestante • Mise bas dans ${d} j`
                : d === 0
                  ? "Gestante • Aujourd'hui"
                  : `Gestante • Dépassé ${Math.abs(d)} j`;
            detailAr = `الذكر: ${animal.matingMaleId ?? "غير محدد"} • تاريخ التزاوج: ${animal.matingDate} • الولادة المتوقعة: ${life.expectedBirthDate}${
              matingsCount > 1 ? ` • سجل التزاوج: ${matingsCount} مرات` : ""
            }`;
            detailFr = `Mâle : ${animal.matingMaleId ?? "Non défini"} • Saillie : ${animal.matingDate} • Prévue : ${life.expectedBirthDate}`;
          } else if (isPreWeaningOnly && life.expectedWeaningDate !== undefined && life.daysUntilWeaning !== undefined) {
            const d = life.daysUntilWeaning;
            badgeAr = d > 0 ? `متبقي للفطام: ${d} يوم` : "جاهز للفطام الآن";
            badgeFr = d > 0 ? `Sevrage dans ${d} j` : "Prêt pour sevrage";
            detailAr = `مولود • الأم: ${animal.motherId ?? "—"} • الأب: ${animal.fatherId ?? "—"} • تاريخ الفطام المتوقع: ${life.expectedWeaningDate}`;
            detailFr = `Jeune • Mère : ${animal.motherId ?? "—"} • Père : ${animal.fatherId ?? "—"} • Sevrage : ${life.expectedWeaningDate}`;
          } else {
            badgeAr = "واصلة لعمر التزاوج";
            badgeFr = "Prête pour reproduction";
            detailAr = `تاريخ الميلاد: ${animal.birthDate} • بلغت سن التزاوج منذ ${life.breedingReadyDate}`;
            detailFr = `Naissance : ${animal.birthDate} • Mature depuis ${life.breedingReadyDate}`;
          }

          return (
            <div
              key={animal.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-300 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/animals/${animal.id}`}
                    className="text-sm font-extrabold text-[#14532D] hover:underline dark:text-green-400"
                  >
                    {lang === "ar" ? animal.nameAr : animal.nameFr} ({animal.id})
                  </Link>
                  <span className="rounded-full bg-amber-100 px-3 py-0.5 text-[11px] font-bold text-amber-950 dark:bg-amber-950 dark:text-amber-300">
                    {lang === "ar" ? badgeAr : badgeFr}
                  </span>
                </div>
                <p className="mt-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                  {lang === "ar" ? detailAr : detailFr}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {isPregnantNow && (
                  <button
                    type="button"
                    onClick={() => handleBirthClick(animal.id, birthGender)}
                    className="rounded-xl bg-[#14532D] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#16A34A]"
                  >
                    {t("🍼 تسجيل ولادة وربط النسب", "🍼 Enregistrer naissance")}
                  </button>
                )}
                {isPreWeaningOnly && (
                  <button
                    type="button"
                    onClick={() => handleConfirmWeaning(animal.id)}
                    className="rounded-xl bg-[#16A34A] px-3.5 py-2 text-xs font-bold text-white"
                  >
                    {t("تأكيد الفطام", "Confirmer sevrage")}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}