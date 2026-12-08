"use client";

import React, { useState } from "react";
import { useApp } from "@/components/AppProvider";

interface TxEntry {
  id: string;
  kind: "expense" | "income";
  title: string;
  millimes: bigint;
}

function formatMillimes(m: bigint): string {
  const zero = BigInt(0);
  const thousand = BigInt(1000);
  const sign = m < zero ? "-" : "";
  const abs = m < zero ? -m : m;
  const dinars = abs / thousand;
  const rem = (abs % thousand).toString().padStart(3, "0");
  return `${sign}${dinars.toString()}.${rem} TND`;
}

export default function FinancePage() {
  const { t } = useApp();
  const [kind, setKind] = useState<"expense" | "income">("expense");
  const [title, setTitle] = useState("");
  const [millimesInput, setMillimesInput] = useState("45000");
  const [entries, setEntries] = useState<TxEntry[]>([
    { id: "f1", kind: "expense", title: "شراء علف مركز", millimes: BigInt(120000) },
    { id: "f2", kind: "income", title: "بيع خروف", millimes: BigInt(450000) },
  ]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    let parsed = BigInt(0);
    try {
      parsed = BigInt(millimesInput.replace(/\D/g, "") || "0");
    } catch {
      parsed = BigInt(0);
    }
    if (parsed <= BigInt(0)) return;
    setEntries((prev) => [{ id: `f-${Date.now()}`, kind, title: title.trim(), millimes: parsed }, ...prev]);
    setTitle("");
  };

  const totalIncome = entries
    .filter((x) => x.kind === "income")
    .reduce((acc, x) => acc + x.millimes, BigInt(0));
  const totalExpense = entries
    .filter((x) => x.kind === "expense")
    .reduce((acc, x) => acc + x.millimes, BigInt(0));
  const net = totalIncome - totalExpense;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t("المالية والمبيعات والمصاريف", "Finances (Ventes & Dépenses)")}</h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {t(
            "تسجيل مباشر للمصاريف والمبيعات بالملّيم بالدينار التونسي دون فواتير أو تعقيد محاسبي.",
            "Enregistrement direct en millimes (TND) sans factures complexes."
          )}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500">{t("إجمالي المبيعات", "Recettes")}</div>
          <div className="mt-1 text-lg font-bold text-[#16A34A]">{formatMillimes(totalIncome)}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500">{t("إجمالي المصاريف", "Dépenses")}</div>
          <div className="mt-1 text-lg font-bold text-[#D97706]">{formatMillimes(totalExpense)}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500">{t("الصافي", "Solde net")}</div>
          <div className="mt-1 text-lg font-bold">{formatMillimes(net)}</div>
        </div>
      </div>

      <form onSubmit={handleAdd} className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-900">
        <select
          value={kind}
          onChange={(e) => setKind(e.target.value as "expense" | "income")}
          className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-xs dark:border-slate-700"
        >
          <option value="expense">{t("مصروف", "Dépense")}</option>
          <option value="income">{t("مبيعات / تحصيل", "Vente / Encaissement")}</option>
        </select>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t("البيان (مثال: بيع حليب)", "Libellé (ex: Vente lait)")}
          className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-xs dark:border-slate-700"
        />
        <input
          type="text"
          value={millimesInput}
          onChange={(e) => setMillimesInput(e.target.value)}
          placeholder={t("المبلغ بالملّيم (مثال: 45000)", "Montant en millimes")}
          className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-xs dark:border-slate-700"
        />
        <button type="submit" className="rounded-xl bg-[#14532D] px-4 py-2 text-xs font-bold text-white">
          {t("+ تسجيل حركة", "+ Enregistrer")}
        </button>
      </form>

      <div className="space-y-2">
        {entries.map((en) => (
          <div key={en.id} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-3.5 text-xs dark:border-slate-800 dark:bg-slate-900">
            <span>{en.title}</span>
            <span className={`font-bold ${en.kind === "income" ? "text-[#16A34A]" : "text-[#D97706]"}`}>
              {en.kind === "income" ? "+" : "-"}
              {formatMillimes(en.millimes)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}