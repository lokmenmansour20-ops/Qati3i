"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useApp } from "@/components/AppProvider";
import { useFarm } from "@/components/FarmDataProvider";

export default function AnimalDetailClient() {
  const params = useParams<{ id: string }>();
  const { lang, t } = useApp();
  const { animals } = useFarm();

  const rawId = decodeURIComponent(params?.id || "");
  const animal = animals.find((a) => a.id.toUpperCase() === rawId.toUpperCase());

  if (!animal) {
    return (
      <div className="p-6 space-y-4">
        <h1 className="text-xl font-bold">
          {t("لم يتم العثور على الحيوان", "Animal introuvable")}
        </h1>
        <p className="text-sm text-slate-500">
          {t("المعرّف المطلوب:", "Identifiant demandé :")} {rawId || "-"}
        </p>
        <Link
          href="/animals"
          className="inline-block rounded-lg bg-emerald-600 px-4 py-2 text-white text-sm"
        >
          {t("العودة إلى سجل القطيع", "Retour au troupeau")}
        </Link>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">
          {lang === "fr" ? animal.nameFr : animal.nameAr} ({animal.id})
        </h1>
        <Link
          href="/animals"
          className="rounded-lg border px-3 py-1.5 text-sm"
        >
          {t("رجوع", "Retour")}
        </Link>
      </div>

      <div className="rounded-xl border p-4 space-y-2 text-sm">
        <div>
          <strong>{t("النوع:", "Espèce :")}</strong>{" "}
          {lang === "fr" ? animal.speciesFr : animal.speciesAr}
        </div>
        <div>
          <strong>{t("السلالة:", "Race :")}</strong>{" "}
          {lang === "fr" ? animal.breedFr : animal.breedAr}
        </div>
        <div>
          <strong>{t("تاريخ الميلاد:", "Date de naissance :")}</strong> {animal.birthDate}
        </div>
        <div>
          <strong>{t("الحالة:", "Statut :")}</strong>{" "}
          {lang === "fr" ? animal.statusFr : animal.statusAr}
        </div>
        <div>
          <strong>{t("آخر متابعة صحية:", "Dernier suivi :")}</strong>{" "}
          {lang === "fr" ? animal.lastHealthFr : animal.lastHealthAr}
        </div>
      </div>
    </div>
  );
}
