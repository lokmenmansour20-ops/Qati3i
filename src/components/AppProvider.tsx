"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type Lang = "ar" | "fr";
export type Theme = "light" | "dark";

export interface AppNotification {
  id: string;
  titleAr: string;
  titleFr: string;
  timeAr: string;
  timeFr: string;
  read: boolean;
  type: "breeding" | "health" | "stock";
}

interface AppContextType {
  lang: Lang;
  setLang: (lang: Lang) => void;
  theme: Theme;
  toggleTheme: () => void;
  notifications: AppNotification[];
  unreadCount: number;
  markAllRead: () => void;
  t: (ar: string, fr: string) => string;
}

const initialNotifications: AppNotification[] = [
  {
    id: "n1",
    titleAr: "موعد ولادة متوقع للنعجة Q-0001 بعد 4 أيام",
    titleFr: "Mise bas prévue pour la brebis Q-0001 dans 4 jours",
    timeAr: "منذ ساعة",
    timeFr: "Il y a 1h",
    read: false,
    type: "breeding",
  },
  {
    id: "n2",
    titleAr: "موعد فطام 3 مواليد في الحظيرة B خلال يومين",
    titleFr: "Sevrage de 3 agneaux (Enclos B) dans 2 jours",
    timeAr: "اليوم 08:00",
    timeFr: "Aujourd'hui 08:00",
    read: false,
    type: "breeding",
  },
  {
    id: "n3",
    titleAr: "انخفاض مخزون العلف المركز عن الحد الأدنى",
    titleFr: "Stock d'aliment concentré sous le seuil minimum",
    timeAr: "أمس",
    timeFr: "Hier",
    read: true,
    type: "stock",
  },
];

function getInitialLang(): Lang {
  if (typeof window === "undefined") return "ar";
  const saved = window.localStorage.getItem("qati3i_lang");
  return saved === "fr" ? "fr" : "ar";
}

function getInitialTheme(): Theme {
  if (typeof window === "undefined") return "light";
  const saved = window.localStorage.getItem("qati3i_theme");
  return saved === "dark" ? "dark" : "light";
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(getInitialLang);
  const [theme, setThemeState] = useState<Theme>(getInitialTheme);
  const [notifications, setNotifications] = useState<AppNotification[]>(initialNotifications);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    window.localStorage.setItem("qati3i_lang", lang);
  }, [lang]);

  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    window.localStorage.setItem("qati3i_theme", theme);
  }, [theme]);

  const setLang = (newLang: Lang) => setLangState(newLang);
  const toggleTheme = () => setThemeState((prev) => (prev === "light" ? "dark" : "light"));
  const markAllRead = () =>
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));

  const unreadCount = notifications.filter((n) => !n.read).length;
  const t = (ar: string, fr: string) => (lang === "ar" ? ar : fr);

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        theme,
        toggleTheme,
        notifications,
        unreadCount,
        markAllRead,
        t,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
