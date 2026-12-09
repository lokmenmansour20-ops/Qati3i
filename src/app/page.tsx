"use client";

import React from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { useFarm } from "@/components/FarmDataProvider";

function formatMillimes(m: bigint): string {
  const zero = BigInt(0);
  const thousand = BigInt(1000);
  const sign = m < zero ? "-" : "";
  const abs = m < zero ? -m : m;
  const dinars = abs / thousand;
  const rem = (abs % thousand).toString().padStart(3, "0");
  return `${sign}${dinars.toString()}.${rem} TND`;
}

export default function Home() {
  const { lang, t } = useApp();
  const { animals, feedStock, transactions, activities, farmerAccount, syncingCloud } = useFarm();

  const activeAnimals = animals.filter((a) => !a.sold && !a.dead);
  const totalAnimals = activeAnimals.length;
  const pregnantCount = activeAnimals.filter((a) => a.pregnant).length;
  const totalFeedKg = feedStock.reduce((sum, f) => sum + f.qtyKg, 0);

  const netMillimes = transactions.reduce((acc, tx) => {
    const val = BigInt(tx.millimes || "0");
    return tx.kind === "income" ? acc + val : acc - val;
  }, BigInt(0));

  const stats = [
    {
      icon: "🐑",
      label: t("إجمالي الحيوانات النشطة", "Animaux actifs"),
      value: totalAnimals.toString(),
      detail: t("في القطيع حالياً", "Actuellement au troupeau"),
      href: "/animals",
    },
    {
      icon: "🤰",
      label: t("الحيوانات الحوامل", "Femelles gestantes"),
      value: pregnantCount.toString(),
      detail: t("قيد المتابعة للولادة", "Suivi de mise bas"),
      href: "/breeding",
    },
    {
      icon: "🌾",
      label: t("مخزون الأعلاف", "Stock d'aliments"),
      value: `${totalFeedKg} ${t("كغ", "kg")}`,
      detail: t("الكمية المتاحة حالياً", "Quantité disponible"),
      href: "/feeding",
    },
    {
      icon: "💰",
      label: t("الرصيد الصافي", "Solde net"),
      value: formatMillimes(netMillimes),
      detail: t("المبيعات ناقص المصاريف", "Ventes moins dépenses"),
      href: "/finance",
    },
  ];

  const quickLinks = [
    { icon: "📋", title: t("إدارة القطيع", "Gérer le troupeau"), href: "/animals" },
    { icon: "🐑", title: t("التكاثر والفطام", "Reproduction & Sevrage"), href: "/breeding" },
    { icon: "🩺", title: t("الصحة ودليل البياطرة", "Santé & Vétos"), href: "/health" },
    { icon: "💰", title: t("تسجيل مصروف / بيع", "Saisir dépense / vente"), href: "/finance" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#14532D] dark:text-green-400">
            {t("لوحة متابعة المزرعة", "Tableau de bord de la ferme")}
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {farmerAccount
              ? `${farmerAccount.farmName} (${farmerAccount.governorate})${
                  syncingCloud ? ` • ${t("جاري المزامنة...", "Synchronisation...")}` : ""
                }`
              : t(
                  "نظرة مباشرة ومبسطة على القطيع، التكاثر، الأعلاف، والحركة المالية.",
                  "Vue directe et simplifiée du troupeau, de la reproduction, des aliments et des finances."
                )}
          </p>
        </div>

        <Link
          href="/animals"
          className="rounded-xl bg-[#14532D] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#16A34A]"
        >
          {t("+ إضافة حيوان جديد", "+ Nouvel animal")}
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-[#16A34A] dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{s.label}</span>
              <span className="text-xl">{s.icon}</span>
            </div>
            <div className="mt-2 text-2xl font-bold">{s.value}</div>
            <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{s.detail}</div>
          </Link>
        ))}
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-3 text-base font-bold">{t("الوصول السريع", "Accès rapide")}</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {quickLinks.map((q) => (
            <Link
              key={q.href}
              href={q.href}
              className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs font-bold transition hover:border-[#16A34A] hover:bg-green-50 dark:border-slate-800 dark:bg-slate-800/60 dark:hover:bg-slate-800"
            >
              <span className="text-lg">{q.icon}</span>
              <span>{q.title}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-3 text-base font-bold">{t("آخر الأنشطة في المزرعة", "Activités récentes")}</h2>
        <div className="space-y-2.5">
          {activities.slice(0, 6).map((act) => (
            <div
              key={act.id}
              className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs dark:bg-slate-800/50"
            >
              <div className="flex items-center gap-3">
                <span className="text-base">{act.icon}</span>
                <div>
                  <div className="font-bold">{lang === "ar" ? act.titleAr : act.titleFr}</div>
                  <div className="text-slate-500 dark:text-slate-400">
                    {lang === "ar" ? act.detailAr : act.detailFr}
                  </div>
                </div>
              </div>
              <span className="shrink-0 text-[11px] text-slate-400">
                {lang === "ar" ? act.timeAr : act.timeFr}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}