"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useApp } from "@/components/AppProvider";
import { useFarm } from "@/components/FarmDataProvider";

export default function AnimalDetailPage() {
  const params = useParams<{ id: string }>();
  const { lang, t } = useApp();
  const { animals, updateAnimal, addAnimal, addHealthLog } = useFarm();

  const rawId = decodeURIComponent(params?.id || "Q-0001").toUpperCase();
  const animal = animals.find((a) => a.id.toUpperCase() === rawId);
  const childrenAnimals = animals.filter(
    (a) => a.motherId?.toUpperCase() === rawId || a.fatherId?.toUpperCase() === rawId
  );

  const [partnerId, setPartnerId] = useState("");
  const [kinWarning, setKinWarning] = useState("");
  const [quickNote, setQuickNote] = useState("");

  if (!animal) {
    return (
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <p className="text-sm font-bold">
          {t(`لم يتم العثور على الحيوان (${rawId})`, `Animal introuvable (${rawId})`)}
        </p>
        <Link href="/animals" className="inline-block text-xs font-semibold text-[#16A34A] hover:underline">
          {t("← العودة إلى قائمة الحيوانات", "← Retour aux animaux")}
        </Link>
      </div>
    );
  }

  const handleCheckKinship = () => {
    const p = partnerId.trim().toUpperCase();
    if (!p) {
      setKinWarning("");
      return;
    }
    const isDirectKin =
      p === animal.motherId?.toUpperCase() ||
      p === animal.fatherId?.toUpperCase() ||
      childrenAnimals.some((c) => c.id.toUpperCase() === p) ||
      p === animal.id.toUpperCase();

    if (isDirectKin) {
      setKinWarning(
        t(
          "تنبيه قرابة مباشرة: هذا الحيوان مرتبط مباشرة (والد/والدة أو ابن/ابنة أو نفس المعرف). يُنصح بمراجعة الاختيار قبل التزاوج.",
          "Alerte parenté directe : lien parent/enfant ou même identifiant détecté."
        )
      );
    } else {
      setKinWarning(
        t(
          "لا توجد قرابة مباشرة مسجلة بين الطرفين في السجل.",
          "Aucune parenté directe enregistrée entre les deux animaux."
        )
      );
    }
  };

  const handleRecordBirth = () => {
    const childId = `Q-${(animals.length + 110).toString().padStart(4, "0")}`;
    addAnimal({
      id: childId,
      nameAr: `مولود ${childId}`,
      nameFr: `Nouveau-né ${childId}`,
      speciesAr: animal.speciesAr,
      speciesFr: animal.speciesFr,
      breedAr: animal.breedAr,
      breedFr: animal.breedFr,
      gender: "female",
      birthDate: new Date().toISOString().slice(0, 10),
      statusAr: "مولود جديد",
      statusFr: "Nouveau-né",
      motherId: animal.gender === "female" ? animal.id : undefined,
      fatherId: animal.gender === "male" ? animal.id : undefined,
      pregnant: false,
      weaned: false,
    });
    updateAnimal(animal.id, { pregnant: false, statusAr: "مرضعة", statusFr: "Allaitante" });
    setQuickNote(t(`تم تسجيل مولود جديد برقم ${childId}`, `Nouveau-né enregistré : ${childId}`));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/animals" className="text-xs font-semibold text-[#16A34A] hover:underline">
            {t("← العودة إلى قائمة الحيوانات", "← Retour aux animaux")}
          </Link>
          <h1 className="mt-1 text-2xl font-bold">
            {lang === "ar" ? animal.nameAr : animal.nameFr}{" "}
            <span className="text-sm font-normal text-slate-500">({animal.id})</span>
          </h1>
        </div>

        <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-[#14532D] dark:bg-green-950 dark:text-green-300">
          {lang === "ar" ? animal.statusAr : animal.statusFr}
        </span>
      </div>

      {quickNote && (
        <div className="rounded-2xl border border-green-300 bg-green-50 px-4 py-3 text-xs font-semibold text-[#14532D] dark:border-green-800 dark:bg-green-950/50 dark:text-green-300">
          {quickNote}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <button
          type="button"
          onClick={handleRecordBirth}
          className="rounded-2xl bg-[#14532D] px-4 py-3 text-xs font-bold text-white transition hover:bg-[#16A34A]"
        >
          {t("🐣 تسجيل ولادة", "🐣 Enregistrer naissance")}
        </button>
        <button
          type="button"
          onClick={() => {
            updateAnimal(animal.id, { weaned: true, statusAr: "مفطوم", statusFr: "Sevré" });
            setQuickNote(t("تم تسجيل الفطام بنجاح", "Sevrage enregistré"));
          }}
          className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800"
        >
          {t("🍼 تسجيل فطام", "🍼 Enregistrer sevrage")}
        </button>
        <button
          type="button"
          onClick={() => {
            const msg = t("جرعة وقائية / فحص دوري", "Soin préventif / contrôle");
            addHealthLog(animal.id, msg);
            setQuickNote(t("تم تسجيل العلاج في السجل الصحي", "Soin ajouté au dossier"));
          }}
          className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800"
        >
          {t("🩺 تسجيل علاج", "🩺 Enregistrer soin")}
        </button>
        <button
          type="button"
          onClick={() => {
            updateAnimal(animal.id, { statusAr: "سليم", statusFr: "Sain" });
            setQuickNote(t("تم تحديث الحالة إلى سليم", "Statut mis à jour : Sain"));
          }}
          className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800"
        >
          {t("✏️ تعديل الحالة", "✏️ Modifier statut")}
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-3 text-base font-bold">{t("بطاقة التعريف", "Identité")}</h2>
          <dl className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <dt className="text-slate-500">{t("النوع", "Espèce")}</dt>
              <dd className="mt-0.5 font-semibold">{lang === "ar" ? animal.speciesAr : animal.speciesFr}</dd>
            </div>
            <div>
              <dt className="text-slate-500">{t("السلالة", "Race")}</dt>
              <dd className="mt-0.5 font-semibold">{lang === "ar" ? animal.breedAr : animal.breedFr}</dd>
            </div>
            <div>
              <dt className="text-slate-500">{t("الجنس", "Sexe")}</dt>
              <dd className="mt-0.5 font-semibold">
                {animal.gender === "female" ? t("أنثى", "Femelle") : t("ذكر", "Mâle")}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">{t("تاريخ الميلاد", "Date naissance")}</dt>
              <dd className="mt-0.5 font-semibold">{animal.birthDate}</dd>
            </div>
          </dl>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-3 text-base font-bold">
            {t("التكاثر والعد التنازلي للإنجاب", "Reproduction & Compte à rebours")}
          </h2>
          {animal.pregnant ? (
            <div className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
              <div className="font-bold">
                {t(
                  `مدة الحمل المتوقعة: ${animal.gestationDays ?? 150} يوماً`,
                  `Durée gestation prévue : ${animal.gestationDays ?? 150} j`
                )}
              </div>
              <div className="mt-1 opacity-80">
                {t(`تاريخ التزاوج: ${animal.matingDate ?? "—"}`, `Date d'accouplement : ${animal.matingDate ?? "—"}`)}
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-500">
              {t("لا يوجد حمل نشط مسجل حالياً.", "Aucune gestation active enregistrée.")}
            </p>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-3 text-base font-bold">
            {t("النسب المباشر (الأم، الأب، المواليد)", "Filiation directe")}
          </h2>
          <div className="space-y-2 text-xs">
            <div>
              <span className="text-slate-500">{t("الأم: ", "Mère : ")}</span>
              {animal.motherId ? (
                <Link href={`/animals/${animal.motherId}`} className="font-semibold text-[#16A34A] hover:underline">
                  {animal.motherId}
                </Link>
              ) : (
                <span>—</span>
              )}
            </div>
            <div>
              <span className="text-slate-500">{t("الأب: ", "Père : ")}</span>
              {animal.fatherId ? (
                <Link href={`/animals/${animal.fatherId}`} className="font-semibold text-[#16A34A] hover:underline">
                  {animal.fatherId}
                </Link>
              ) : (
                <span>—</span>
              )}
            </div>
            <div>
              <span className="text-slate-500">{t("المواليد: ", "Descendance : ")}</span>
              {childrenAnimals.length > 0 ? (
                <span className="inline-flex flex-wrap gap-2">
                  {childrenAnimals.map((c) => (
                    <Link
                      key={c.id}
                      href={`/animals/${c.id}`}
                      className="rounded-lg bg-slate-100 px-2 py-0.5 font-semibold dark:bg-slate-800"
                    >
                      {c.id}
                    </Link>
                  ))}
                </span>
              ) : (
                <span>—</span>
              )}
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-3 text-base font-bold">
            {t("فحص القرابة للتزاوج والسجل الصحي", "Vérification parenté & Santé")}
          </h2>
          <div className="flex gap-2">
            <input
              type="text"
              value={partnerId}
              onChange={(e) => setPartnerId(e.target.value)}
              placeholder={t("معرف الطرف الآخر (مثال: Q-0004)", "ID partenaire (ex: Q-0004)")}
              className="flex-1 rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-xs dark:border-slate-700"
            />
            <button
              type="button"
              onClick={handleCheckKinship}
              className="rounded-xl bg-[#16A34A] px-3 py-2 text-xs font-bold text-white"
            >
              {t("فحص", "Vérifier")}
            </button>
          </div>
          {kinWarning && (
            <p className="mt-2 rounded-xl bg-slate-100 p-2.5 text-xs font-medium dark:bg-slate-800">
              {kinWarning}
            </p>
          )}
          <div className="mt-4 border-t border-slate-200 pt-3 text-xs dark:border-slate-800">
            <span className="text-slate-500">{t("آخر سجل صحي: ", "Dernier soin : ")}</span>
            <span className="font-semibold">{lang === "ar" ? animal.lastHealthAr : animal.lastHealthFr}</span>
          </div>
        </section>
      </div>
    </div>
  );
}