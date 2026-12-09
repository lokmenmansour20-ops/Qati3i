"use client";

import React, { useState } from "react";
import { useApp } from "@/components/AppProvider";
import { useFarm } from "@/components/FarmDataProvider";

const GOVERNORATES = [
  { ar: "تطاوين", fr: "Tataouine" },
  { ar: "مدنين", fr: "Médenine" },
  { ar: "قابس", fr: "Gabès" },
  { ar: "صفاقس", fr: "Sfax" },
  { ar: "سيدي بوزيد", fr: "Sidi Bouzid" },
  { ar: "القيروان", fr: "Kairouan" },
  { ar: "قفصة", fr: "Gafsa" },
  { ar: "توزر", fr: "Tozeur" },
  { ar: "قبلي", fr: "Kébili" },
];

export default function AdminDashboardPage() {
  const { lang, t } = useApp();
  const {
    animals,
    vets,
    farmerAccount,
    adminUnlocked,
    unlockAdmin,
    lockAdmin,
    addVetByAdmin,
    removeVetByAdmin,
  } = useFarm();

  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState("");

  const [nameAr, setNameAr] = useState("");
  const [nameFr, setNameFr] = useState("");
  const [govAr, setGovAr] = useState("تطاوين");
  const [cityAr, setCityAr] = useState("تطاوين المدينة");
  const [cityFr] = useState("Tataouine Centre");
  const [phone, setPhone] = useState("");

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = unlockAdmin(pin);
    if (!ok) {
      setPinError(t("رمز الإدارة غير صحيح.", "Code administrateur invalide."));
      return;
    }
    setPinError("");
    setPin("");
  };

  const handleAddVet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameAr.trim() || !phone.trim()) return;
    const foundGov = GOVERNORATES.find((g) => g.ar === govAr) || { ar: govAr, fr: govAr };
    addVetByAdmin({
      nameAr: nameAr.trim(),
      nameFr: nameFr.trim() || nameAr.trim(),
      governorateAr: foundGov.ar,
      governorateFr: foundGov.fr,
      cityAr: cityAr.trim() || foundGov.ar,
      cityFr: cityFr.trim() || foundGov.fr,
      phone: phone.trim(),
    });
    setNameAr("");
    setNameFr("");
    setPhone("");
  };

  if (!adminUnlocked) {
    return (
      <div className="mx-auto max-w-md space-y-4 rounded-2xl border border-slate-300 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
          {t("لوحة إدارة التطبيق", "Tableau d'administration")}
        </h1>
        <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
          {t(
            "هذه اللوحة مخصصة لإدارة المنصة وإضافة أرقام وولايات الأطباء البياطرة المعتمدين.",
            "Espace réservé à l'administration pour gérer l'annuaire officiel des vétérinaires."
          )}
        </p>

        {pinError && (
          <div className="rounded-xl border border-amber-400 bg-amber-50 p-2.5 text-xs font-bold text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
            {pinError}
          </div>
        )}

        <form onSubmit={handleUnlock} className="space-y-3">
          <input
            type="password"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder={t("أدخل رمز الدخول الخاص بالإدارة", "Entrez le code administrateur")}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
          />
          <button
            type="submit"
            className="w-full rounded-xl bg-[#14532D] py-2.5 text-xs font-bold text-white hover:bg-[#16A34A]"
          >
            {t("دخول لوحة الإدارة", "Accéder à l'administration")}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {t("إدارة المنصة ودليل البياطرة", "Administration & Annuaire Vétérinaires")}
          </h1>
          <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-400">
            {t(
              "إضافة وحذف الأطباء البياطرة حسب الولايات لتظهر مباشرة لدى الفلاحين للعرض والاتصال فقط.",
              "Ajoutez ou retirez les vétérinaires par gouvernorat pour l'affichage côté éleveurs."
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={lockAdmin}
          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          {t("قفل لوحة الإدارة", "Verrouiller")}
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-300 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500">{t("البياطرة المعتمدون", "Vétérinaires")}</div>
          <div className="mt-1 text-2xl font-extrabold text-[#14532D] dark:text-green-400">{vets.length}</div>
        </div>
        <div className="rounded-2xl border border-slate-300 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500">{t("إجمالي رؤوس القطيع المسجلة", "Animaux enregistrés")}</div>
          <div className="mt-1 text-2xl font-extrabold">{animals.length}</div>
        </div>
        <div className="rounded-2xl border border-slate-300 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500">{t("حساب المزرعة النشط", "Compte actif")}</div>
          <div className="mt-1 text-sm font-bold">
            {farmerAccount
              ? `${farmerAccount.farmName} (${farmerAccount.governorate})`
              : t("غير مسجل دخول", "Non connecté")}
          </div>
        </div>
      </div>

      <form
        onSubmit={handleAddVet}
        className="grid gap-3 rounded-2xl border border-slate-300 bg-white p-4 shadow-xs sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900"
      >
        <input
          type="text"
          value={nameAr}
          onChange={(e) => setNameAr(e.target.value)}
          placeholder={t("اسم الطبيب البيطري (عربي)", "Nom du vétérinaire (AR)")}
          className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
        />
        <input
          type="text"
          value={nameFr}
          onChange={(e) => setNameFr(e.target.value)}
          placeholder={t("الاسم بالفرنسية (اختياري)", "Nom en français (optionnel)")}
          className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
        />
        <select
          value={govAr}
          onChange={(e) => setGovAr(e.target.value)}
          className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold dark:border-slate-700 dark:bg-slate-800"
        >
          {GOVERNORATES.map((g) => (
            <option key={g.ar} value={g.ar}>
              {lang === "ar" ? g.ar : g.fr}
            </option>
          ))}
        </select>
        <input
          type="text"
          value={cityAr}
          onChange={(e) => setCityAr(e.target.value)}
          placeholder={t("المنطقة / المدينة", "Ville / Zone")}
          className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
        />
        <input
          type="text"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder={t("رقم الهاتف (+216 ...)", "Téléphone (+216 ...)")}
          className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
        />
        <button
          type="submit"
          className="rounded-xl bg-[#14532D] px-4 py-2 text-xs font-bold text-white hover:bg-[#16A34A]"
        >
          {t("+ إضافة بيطري للدليل", "+ Ajouter vétérinaire")}
        </button>
      </form>

      <div className="space-y-2.5">
        {vets.map((v) => (
          <div
            key={v.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-300 bg-white p-3.5 text-xs dark:border-slate-800 dark:bg-slate-900"
          >
            <div>
              <span className="font-extrabold text-slate-900 dark:text-white">
                {lang === "ar" ? v.nameAr : v.nameFr}
              </span>
              <span className="ms-2 rounded-full bg-green-100 px-2.5 py-0.5 text-[10px] font-bold text-[#14532D] dark:bg-green-950 dark:text-green-300">
                {lang === "ar" ? v.governorateAr : v.governorateFr} — {lang === "ar" ? v.cityAr : v.cityFr}
              </span>
              <span className="ms-2 font-semibold text-slate-600 dark:text-slate-400" dir="ltr">
                {v.phone}
              </span>
            </div>
            <button
              type="button"
              onClick={() => removeVetByAdmin(v.id)}
              className="rounded-lg bg-amber-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-amber-700"
            >
              {t("حذف", "Supprimer")}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}