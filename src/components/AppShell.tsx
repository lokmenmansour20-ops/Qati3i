"use client";

import { useEffect, useRef } from "react";
import React, { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "./AppProvider";

interface NavItem {
  href: string;
  icon: string;
  labelAr: string;
  labelFr: string;
  mobilePrimary?: boolean;
}

const navItems: NavItem[] = [
  { href: "/", icon: "🏠", labelAr: "الرئيسية", labelFr: "Accueil", mobilePrimary: true },
  { href: "/animals", icon: "🐑", labelAr: "الحيوانات", labelFr: "Animaux", mobilePrimary: true },
  { href: "/breeding", icon: "🍼", labelAr: "التكاثر والمواليد", labelFr: "Reproduction", mobilePrimary: true },
  { href: "/health", icon: "🩺", labelAr: "الصحة ودليل البياطرة", labelFr: "Santé & Vétos", mobilePrimary: true },
  { href: "/feeding", icon: "🌾", labelAr: "الأعلاف والمخزون", labelFr: "Aliments & Stock" },
  { href: "/finance", icon: "💰", labelAr: "المصاريف والمبيعات", labelFr: "Finances" },
  { href: "/reports", icon: "📊", labelAr: "التقارير والنسخ", labelFr: "Rapports", mobilePrimary: true },
  { href: "/admin", icon: "🛡️", labelAr: "الإدارة (Admin)", labelFr: "Administration" },
];

function AppShellContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { lang, setLang, theme, toggleTheme, notifications, unreadCount, markAllRead, t } = useApp();
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!notifOpen) return;
    const handleOutsideClick = (event: MouseEvent | TouchEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("touchstart", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("touchstart", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [notifOpen]);

  const isDark = theme === "dark";

  return (
    <div
      className={`min-h-screen transition-colors ${
        isDark ? "bg-slate-950 text-slate-100" : "bg-slate-100 text-slate-900"
      }`}
    >
      <header
        className={`sticky top-0 z-30 border-b shadow-xs ${
          isDark
            ? "border-slate-800 bg-slate-900"
            : "border-slate-300 bg-white"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-emerald-200 bg-white p-1 shadow-xs">
              <img src="/brand-icon.png" alt="Qati3i" className="h-full w-full object-contain" />
            </div>
            <div>
              <div className="text-base font-extrabold leading-tight text-[#14532D] dark:text-green-400">
                {t("قطيعي", "Qati3i")}
              </div>
              <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                {t("إدارة القطيع والمزرعة", "Gestion du troupeau")}
              </div>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/admin"
              className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                pathname.startsWith("/admin")
                  ? "border-[#14532D] bg-[#14532D] text-white"
                  : isDark
                  ? "border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
                  : "border-slate-300 bg-slate-100 text-slate-800 hover:bg-slate-200"
              }`}
            >
              {t("الأدمن", "Admin")}
            </Link>

            <Link
              href="/login"
              className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                isDark
                  ? "border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
                  : "border-slate-300 bg-slate-100 text-slate-800 hover:bg-slate-200"
              }`}
            >
              {t("الحساب", "Compte")}
            </Link>

            <button
              type="button"
              onClick={() => setLang(lang === "ar" ? "fr" : "ar")}
              className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                isDark
                  ? "border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
                  : "border-slate-300 bg-slate-100 text-slate-800 hover:bg-slate-200"
              }`}
              title={t("تغيير اللغة", "Changer la langue")}
            >
              {lang === "ar" ? "FR" : "عربي"}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className={`flex h-9 w-9 items-center justify-center rounded-xl border text-sm transition ${
                isDark
                  ? "border-slate-700 bg-slate-800 text-amber-400 hover:bg-slate-700"
                  : "border-slate-300 bg-slate-100 text-slate-800 hover:bg-slate-200"
              }`}
              title={t("الوضع الليلي / النهاري", "Mode sombre / clair")}
            >
              {isDark ? "☀️" : "🌙"}
            </button>

            <div className="relative">
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                className={`relative flex h-9 w-9 items-center justify-center rounded-xl border text-sm transition ${
                  isDark
                    ? "border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
                    : "border-slate-300 bg-slate-100 text-slate-800 hover:bg-slate-200"
                }`}
                title={t("الإشعارات", "Notifications")}
              >
                🔔
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -end-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D97706] px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div
                  className={`absolute end-0 mt-2 w-80 rounded-2xl border p-3 shadow-lg ${
                    isDark
                      ? "border-slate-700 bg-slate-900 text-slate-100"
                      : "border-slate-300 bg-white text-slate-900"
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between border-b border-slate-200 pb-2 dark:border-slate-800">
                    <span className="text-xs font-bold">
                      {t("التنبيهات والمواعيد", "Alertes & Rendez-vous")}
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllRead}
                        className="text-[11px] font-bold text-[#14532D] hover:underline dark:text-green-400"
                      >
                        {t("تحديد الكل كمقروء", "Tout marquer lu")}
                      </button>
                    )}
                  </div>
                  <div className="max-h-64 space-y-2 overflow-y-auto">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`rounded-xl p-2.5 text-xs ${
                          n.read
                            ? isDark
                              ? "bg-slate-800/40 text-slate-400"
                              : "bg-slate-100 text-slate-600"
                            : isDark
                            ? "bg-green-950/40 text-slate-100"
                            : "bg-green-100 text-slate-900"
                        }`}
                      >
                        <div className="font-semibold">
                          {lang === "ar" ? n.titleAr : n.titleFr}
                        </div>
                        <div className="mt-1 text-[10px] opacity-75">
                          {lang === "ar" ? n.timeAr : n.timeFr}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            </div>
          </div>
        </div>
      </header>

      {pathname.startsWith("/login") ? (
        <main className="mx-auto max-w-7xl px-4 py-8">{children}</main>
      ) : (
        <>
          <div className="mx-auto flex max-w-7xl gap-6 px-4 pb-24 pt-6 md:pb-8">
            <aside className="hidden w-64 shrink-0 md:block">
              <nav
                className={`sticky top-22 space-y-1.5 rounded-2xl border p-3 shadow-xs ${
                  isDark
                    ? "border-slate-800 bg-slate-900"
                    : "border-slate-300 bg-white"
                }`}
              >
                {navItems.map((item) => {
                  const active =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                        active
                          ? "bg-[#14532D] text-white shadow-xs"
                          : isDark
                          ? "text-slate-300 hover:bg-slate-800"
                          : "text-slate-800 hover:bg-slate-100"
                      }`}
                    >
                      <span className="text-base">{item.icon}</span>
                      <span>{lang === "ar" ? item.labelAr : item.labelFr}</span>
                    </Link>
                  );
                })}
              </nav>
            </aside>

            <main className="min-w-0 flex-1">{children}</main>
          </div>

          <nav
            className={`fixed bottom-0 inset-x-0 z-30 border-t md:hidden ${
              isDark
                ? "border-slate-800 bg-slate-900"
                : "border-slate-300 bg-white"
            }`}
          >
            <div className="grid grid-cols-5 py-1.5">
              {navItems
                .filter((i) => i.mobilePrimary)
                .map((item) => {
                  const active =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[11px] font-bold ${
                        active
                          ? "text-[#14532D] dark:text-green-400"
                          : isDark
                          ? "text-slate-400"
                          : "text-slate-700"
                      }`}
                    >
                      <span className="text-base">{item.icon}</span>
                      <span className="truncate max-w-[68px]">
                        {lang === "ar" ? item.labelAr : item.labelFr}
                      </span>
                    </Link>
                  );
                })}
            </div>
          </nav>
        </>
      )}
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-100 dark:bg-slate-950" />}>
      <AppShellContent>{children}</AppShellContent>
    </Suspense>
  );
}