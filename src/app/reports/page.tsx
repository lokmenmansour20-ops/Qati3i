"use client";

import React, { useState } from "react";
import { useApp } from "@/components/AppProvider";
import { useFarm } from "@/components/FarmDataProvider";

export default function ReportsPage() {
  const { t } = useApp();
  const { exportSnapshotJson, importSnapshotJson, resetDemoData } = useFarm();
  const [msg, setMsg] = useState("");
  const [rawJson, setRawJson] = useState("");

  const handleDownloadBackup = () => {
    const content = exportSnapshotJson();
    const blob = new Blob([content], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `qati3i-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMsg(t("تم تنزيل ملف النسخة الاحتياطية بنجاح.", "Fichier de sauvegarde téléchargé."));
  };

  const handleRestore = () => {
    if (!rawJson.trim()) return;
    const ok = importSnapshotJson(rawJson);
    setMsg(
      ok
        ? t("تمت استعادة البيانات بنجاح.", "Données restaurées avec succès.")
        : t("صيغة الملف غير صالحة.", "Format JSON invalide.")
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t("التقارير والنسخ الاحتياطي", "Rapports & Sauvegarde")}</h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {t(
            "تنزيل نسخة احتياطية حقيقية لبيانات المزرعة واستعادتها في أي وقت.",
            "Téléchargez une sauvegarde réelle des données et restaurez-la à tout moment."
          )}
        </p>
      </div>

      {msg && (
        <div className="rounded-2xl border border-green-300 bg-green-50 p-3.5 text-xs font-semibold text-[#14532D] dark:border-green-900 dark:bg-green-950/40 dark:text-green-300">
          {msg}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold">{t("تصدير نسخة احتياطية", "Exporter sauvegarde")}</h2>
          <p className="text-xs text-slate-500">
            {t(
              "احفظ جميع بيانات القطيع، التكاثر، الصحة، والمالية في ملف JSON.",
              "Sauvegardez tout le troupeau et les finances en JSON."
            )}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleDownloadBackup}
              className="rounded-xl bg-[#14532D] px-4 py-2 text-xs font-bold text-white"
            >
              {t("💾 تنزيل النسخة الاحتياطية", "💾 Télécharger sauvegarde")}
            </button>
            <button
              type="button"
              onClick={() => {
                resetDemoData();
                setMsg(t("تمت إعادة ضبط البيانات الافتراضية.", "Données initiales restaurées."));
              }}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold dark:border-slate-700"
            >
              {t("إعادة الضبط الافتراضي", "Réinitialiser")}
            </button>
          </div>
        </div>

        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold">{t("استعادة من نسخة احتياطية", "Restaurer sauvegarde")}</h2>
          <textarea
            rows={4}
            value={rawJson}
            onChange={(e) => setRawJson(e.target.value)}
            placeholder={t("الصق محتوى ملف النسخة الاحتياطية هنا...", "Collez le contenu JSON ici...")}
            className="w-full rounded-xl border border-slate-300 bg-transparent p-2.5 text-xs dark:border-slate-700"
          />
          <button
            type="button"
            onClick={handleRestore}
            className="rounded-xl bg-[#16A34A] px-4 py-2 text-xs font-bold text-white"
          >
            {t("📥 استعادة البيانات الآن", "📥 Restaurer maintenant")}
          </button>
        </div>
      </div>
    </div>
  );
}