"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useApp } from "@/components/AppProvider";

interface AnimalRecord {
  id: string;
  nameAr: string;
  nameFr: string;
  speciesAr: string;
  speciesFr: string;
  breedAr: string;
  breedFr: string;
  gender: "female" | "male";
  ageAr: string;
  ageFr: string;
  statusAr: string;
  statusFr: string;
  motherId?: string;
  fatherId?: string;
  childrenIds: string[];
  pregnant: boolean;
  matingDate?: string;
  daysLeftToBirth?: number;
  lastHealthAr: string;
  lastHealthFr: string;
}

const sampleAnimals: Record<string, AnimalRecord> = {
  "Q-0001": {
    id: "Q-0001",
    nameAr: "نعجة 01",
    nameFr: "Brebis 01",
    speciesAr: "أغنام",
    speciesFr: "Ovins",
    breedAr: "برقي",
    breedFr: "Barbarine",
    gender: "female",
    ageAr: "3 سنوات",
    ageFr: "3 ans",
    statusAr: "حامل",
    statusFr: "Gestante",
    motherId: "Q-0010",
    fatherId: "Q-0004",
    childrenIds: ["Q-0102", "Q-0103"],
    pregnant: true,
    matingDate: "2026-07-15",
    daysLeftToBirth: 4,
    lastHealthAr: "لقاح وقائي — منذ شهرين",
    lastHealthFr: "Vaccin préventif — il y a 2 mois",
  },
  "Q-0004": {
    id: "Q-0004",
    nameAr: "كبش الفحل 04",
    nameFr: "Bélier 04",
    speciesAr: "أغنام",
    speciesFr: "Ovins",
    breedAr: "برقي",
    breedFr: "Barbarine",
    gender: "male",
    ageAr: "4 سنوات",
    ageFr: "4 ans",
    statusAr: "نشط للتلقيح",
    statusFr: "Actif",
    childrenIds: ["Q-0001", "Q-0102"],
    pregnant: false,
    lastHealthAr: "فحص دوري سليم",
    lastHealthFr: "Contrôle sain",
  },
};

export default function AnimalDetailPage() {
  const params = useParams<{ id: string }>();
  const { lang, t } = useApp();
  const rawId = params?.id || "Q-0001";
  const base = sampleAnimals[rawId] || {
    ...sampleAnimals["Q-0001"],
    id: rawId,
    nameAr: `حيوان ${rawId}`,
    nameFr: `Animal ${rawId}`,
  };

  const [statusAr, setStatusAr] = useState(base.statusAr);
  const [statusFr, setStatusFr] = useState(base.statusFr);
  const [partnerId, setPartnerId] = useState("");
  const [kinWarning, setKinWarning] = useState("");
  const [quickNote, setQuickNote] = useState("");

  const handleCheckKinship = () => {
    const p = partnerId.trim().toUpperCase();
    if (!p) {
      setKinWarning("");
      return;
    }
    const isDirectKin =
      p === base.motherId ||
      p === base.fatherId ||
      base.childrenIds.includes(p) ||
      p === base.id;

    if (isDirectKin) {
      setKinWarning(
        t(
          "تنبيه قرابة مباشرة: هذا الحيوان مرتبط مباشرة (والد/والدة أو ابن/ابنة أو نفس المعرف). يُنصح بمراجعة الاختيار قبل التزاوج.",
          "Alerte parenté directe : lien parent/enfant ou même identifiant détecté. Vérifiez avant accouplement."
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

  const handleQuickAction = (labelAr: string, labelFr: string) => {
    if (labelAr.includes("فطام")) {
      setStatusAr("مفطوم / جاهز");
      setStatusFr("Sevré");
    }
    setQuickNote(t(`تم تسجيل: ${labelAr}`, `Enregistré : ${labelFr}`));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/animals"
            className="text-xs font-semibold text-[#16A34A] hover:underline"
          >
            {t("← العودة إلى قائمة الحيوانات", "← Retour aux animaux")}
          </Link>
          <h1 className="mt-1 text-2xl font-bold">
            {lang === "ar" ? base.nameAr : base.nameFr}{" "}
            <span className="text-sm font-normal text-slate-500">({base.id})</span>
          </h1>
        </div>

        <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-[#14532D] dark:bg-green-950 dark:text-green-300">
          {lang === "ar" ? statusAr : statusFr}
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
          onClick={() => handleQuickAction("ولادة جديدة", "Nouvelle naissance")}
          className="rounded-2xl bg-[#14532D] px-4 py-3 text-xs font-bold text-white transition hover:bg-[#16A34A]"
        >
          {t("🐣 تسجيل ولادة", "🐣 Enregistrer naissance")}
        </button>
        <button
          type="button"
          onClick={() => handleQuickAction("تم الفطام", "Sevrage effectué")}
          className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800"
        >
          {t("🍼 تسجيل فطام", "🍼 Enregistrer sevrage")}
        </button>
        <button
          type="button"
          onClick={() => handleQuickAction("علاج / لقاح", "Soin / Vaccin")}
          className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800"
        >
          {t("🩺 تسجيل علاج", "🩺 Enregistrer soin")}
        </button>
        <button
          type="button"
          onClick={() => {
            setStatusAr("سليم");
            setStatusFr("Sain");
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
              <dd className="mt-0.5 font-semibold">{lang === "ar" ? base.speciesAr : base.speciesFr}</dd>
            </div>
            <div>
              <dt className="text-slate-500">{t("السلالة", "Race")}</dt>
              <dd className="mt-0.5 font-semibold">{lang === "ar" ? base.breedAr : base.breedFr}</dd>
            </div>
            <div>
              <dt className="text-slate-500">{t("الجنس", "Sexe")}</dt>
              <dd className="mt-0.5 font-semibold">
                {base.gender === "female" ? t("أنثى", "Femelle") : t("ذكر", "Mâle")}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">{t("العمر", "Âge")}</dt>
              <dd className="mt-0.5 font-semibold">{lang === "ar" ? base.ageAr : base.ageFr}</dd>
            </div>
          </dl>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-3 text-base font-bold">
            {t("التكاثر والعد التنازلي للإنجاب", "Reproduction & Compte à rebours")}
          </h2>
          {base.pregnant ? (
            <div className="space-y-2 text-xs">
              <div className="rounded-xl bg-amber-50 p-3 text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                <div className="font-bold">
                  {t(
                    `متبقي للولادة: ${base.daysLeftToBirth ?? 0} أيام`,
                    `Jours restants avant mise bas : ${base.daysLeftToBirth ?? 0} j`
                  )}
                </div>
                <div className="mt-1 opacity-80">
                  {t(`تاريخ التزاوج: ${base.matingDate}`, `Date d'accouplement : ${base.matingDate}`)}
                </div>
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
              {base.motherId ? (
                <Link href={`/animals/${base.motherId}`} className="font-semibold text-[#16A34A] hover:underline">
                  {base.motherId}
                </Link>
              ) : (
                <span>—</span>
              )}
            </div>
            <div>
              <span className="text-slate-500">{t("الأب: ", "Père : ")}</span>
              {base.fatherId ? (
                <Link href={`/animals/${base.fatherId}`} className="font-semibold text-[#16A34A] hover:underline">
                  {base.fatherId}
                </Link>
              ) : (
                <span>—</span>
              )}
            </div>
            <div>
              <span className="text-slate-500">{t("المواليد: ", "Descendance : ")}</span>
              {base.childrenIds.length > 0 ? (
                <span className="inline-flex flex-wrap gap-2">
                  {base.childrenIds.map((cid) => (
                    <Link
                      key={cid}
                      href={`/animals/${cid}`}
                      className="rounded-lg bg-slate-100 px-2 py-0.5 font-semibold dark:bg-slate-800"
                    >
                      {cid}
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
            <span className="font-semibold">{lang === "ar" ? base.lastHealthAr : base.lastHealthFr}</span>
          </div>
        </section>
      </div>
    </div>
  );
}