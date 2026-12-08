"use client";

import React, { useState } from "react";
import { useApp } from "@/components/AppProvider";

export default function ReportsPage() {
  const { t } = useApp();
  const [backupMsg, setBackupMsg] = useState("");

  const handleBackup = () => {
    const stamp = new Date().toISOString().slice(0, 19).replace("T", " ");
    setBackupMsg(t(`تم تجهيز نسخة احتياطية محلية بتاريخ ${stamp}`, `Sauvegarde préparée le ${stamp}`));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t("التقارير والنسخ الاحتياطي", "Rapports & Sauvegarde")}</h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {t(
            "تصدير السجلات وإنشاء نسخة احتياطية لبيانات المزرعة بسهولة.",
            "Export des données et sauvegarde de la ferme."
          )}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold">{t("النسخ الاحتياطي والاستعادة", "Sauvegarde & Restauration")}</h2>
          <p className="mt-1 text-xs text-slate-500">
            {t("احفظ نسخة احتياطية دورية لبيانات القطيع والسجلات.", "Créez une sauvegarde régulière de vos données.")}
          </p>
          <button
            type="button"
            onClick={handleBackup}
            className="mt-4 rounded-xl bg-[#14532D] px-4 py-2 text-xs font-bold text-white"
          >
            {t("💾 إنشاء نسخة احتياطية الآن", "💾 Créer une sauvegarde")}
          </button>
          {backupMsg && (
            <div className="mt-3 rounded-xl bg-green-50 p-2.5 text-xs font-semibold text-[#14532D] dark:bg-green-950/40 dark:text-green-300">
              {backupMsg}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold">{t("الاستيراد والتصدير", "Import & Export")}</h2>
          <p className="mt-1 text-xs text-slate-500">
            {t("تصدير ملخص القطيع والحركة المالية بصيغة CSV/Excel.", "Exportez le résumé du troupeau et des finances.")}
          </p>
          <button
            type="button"
            onClick={() => setBackupMsg(t("تم تجهيز ملف التصدير بنجاح", "Export prêt"))}
            className="mt-4 rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold dark:border-slate-700"
          >
            {t("📥 تصدير تقرير ملخص", "📥 Exporter un résumé")}
          </button>
        </div>
      </div>
    </div>
  );
}