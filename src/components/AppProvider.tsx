"use client";

import React, { createContext, useContext, useEffect, useSyncExternalStore } from "react";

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
    titleAr: "موعد فطام الحمل Q-0102 خلال يومين",
    titleFr: "Sevrage de l'agneau Q-0102 dans 2 jours",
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

const listeners = new Set<() => void>();
function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}
function notify() {
  listeners.forEach((cb) => cb());
}

function getLangSnapshot(): Lang {
  if (typeof window === "undefined") return "ar";
  return window.localStorage.getItem("qati3i_lang") === "fr" ? "fr" : "ar";
}
function getLangServer(): Lang {
  return "ar";
}

function getThemeSnapshot(): Theme {
  if (typeof window === "undefined") return "light";
  return window.localStorage.getItem("qati3i_theme") === "dark" ? "dark" : "light";
}
function getThemeServer(): Theme {
  return "light";
}

let cachedNotifsRaw = "";
let cachedNotifs: AppNotification[] = initialNotifications;

function getNotifsSnapshot(): AppNotification[] {
  if (typeof window === "undefined") return initialNotifications;
  const raw = window.localStorage.getItem("qati3i_notifs") || "";
  if (raw !== cachedNotifsRaw) {
    cachedNotifsRaw = raw;
    try {
      cachedNotifs = raw ? (JSON.parse(raw) as AppNotification[]) : initialNotifications;
    } catch {
      cachedNotifs = initialNotifications;
    }
  }
  return cachedNotifs;
}
function getNotifsServer(): AppNotification[] {
  return initialNotifications;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const lang = useSyncExternalStore(subscribe, getLangSnapshot, getLangServer);
  const theme = useSyncExternalStore(subscribe, getThemeSnapshot, getThemeServer);
  const notifications = useSyncExternalStore(subscribe, getNotifsSnapshot, getNotifsServer);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  const setLang = (newLang: Lang) => {
    window.localStorage.setItem("qati3i_lang", newLang);
    notify();
  };

  const toggleTheme = () => {
    const next: Theme = theme === "light" ? "dark" : "light";
    window.localStorage.setItem("qati3i_theme", next);
    notify();
  };

  const markAllRead = () => {
    const updated = notifications.map((n) => ({ ...n, read: true }));
    window.localStorage.setItem("qati3i_notifs", JSON.stringify(updated));
    notify();
  };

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