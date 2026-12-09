"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/components/AppProvider";
import { useFarm } from "@/components/FarmDataProvider";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";

const GOVERNORATES = [
  "تطاوين",
  "مدنين",
  "قابس",
  "صفاقس",
  "سيدي بوزيد",
  "القيروان",
  "قفصة",
  "توزر",
  "قبلي",
  "الكاف",
  "جندوبة",
  "باجة",
  "سليانة",
  "المنستير",
  "المهدية",
  "سوسة",
  "نابل",
  "بنزرت",
  "أريانة",
  "بن عروس",
  "منوبة",
  "تونس",
  "زغوان",
];

export default function LoginPage() {
  const router = useRouter();
  const { t } = useApp();
  const { farmerAccount, loginFarmer, logoutFarmer } = useFarm();

  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [farmName, setFarmName] = useState("");
  const [governorate, setGovernorate] = useState("تطاوين");
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback("");

    if (!email.trim() || !password.trim()) {
      setFeedback(
        t(
          "يرجى إدخال البريد الإلكتروني وكلمة المرور.",
          "Veuillez saisir l'adresse e-mail et le mot de passe."
        )
      );
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      loginFarmer({
        fullName: fullName.trim() || email.split("@")[0],
        farmName: farmName.trim() || t("مزرعتي", "Ma Ferme"),
        governorate,
        email: email.trim(),
        offlineMode: true,
      });
      router.push("/");
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setFeedback(error.message);
        return;
      }

      const meta = (data.user?.user_metadata ?? {}) as Record<string, string>;
      loginFarmer({
        userId: data.user?.id,
        fullName: meta.full_name?.trim() || fullName.trim() || email.split("@")[0],
        farmName: meta.farm_name?.trim() || farmName.trim() || t("مزرعتي", "Ma Ferme"),
        governorate: meta.governorate?.trim() || governorate,
        email: data.user?.email || email.trim(),
        offlineMode: false,
      });
      router.push("/");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback("");

    if (!fullName.trim() || !email.trim() || !password.trim()) {
      setFeedback(
        t(
          "يرجى إدخال الاسم الكامل والبريد الإلكتروني وكلمة المرور.",
          "Veuillez saisir le nom complet, l'e-mail et le mot de passe."
        )
      );
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      loginFarmer(
        {
          fullName: fullName.trim(),
          farmName: farmName.trim() || t("مزرعتي", "Ma Ferme"),
          governorate,
          email: email.trim(),
          offlineMode: true,
        },
        { cleanStart: true }
      );
      router.push("/");
      return;
    }

    setLoading(true);
    try {
      const resolvedFarmName = farmName.trim() || t("مزرعتي", "Ma Ferme");
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            farm_name: resolvedFarmName,
            governorate,
          },
        },
      });

      if (error) {
        setFeedback(error.message);
        return;
      }

      loginFarmer(
        {
          userId: data.user?.id,
          fullName: fullName.trim(),
          farmName: resolvedFarmName,
          governorate,
          email: email.trim(),
          offlineMode: false,
        },
        { cleanStart: true }
      );

      if (data.session) {
        router.push("/");
      } else {
        setFeedback(
          t(
            "تم إنشاء الحساب. يرجى تأكيد بريدك الإلكتروني إذا كان التفعيل مطلوباً ثم تسجيل الدخول.",
            "Compte créé. Veuillez vérifier votre e-mail si nécessaire puis vous connecter."
          )
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback("");

    if (!email.trim()) {
      setFeedback(
        t(
          "يرجى إدخال البريد الإلكتروني لاستعادة كلمة السر.",
          "Saisissez votre e-mail pour réinitialiser le mot de passe."
        )
      );
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      setFeedback(
        t(
          "إعدادات الخادم غير مفعّلة حالياً؛ يمكنك المتابعة في الوضع المحلي.",
          "Configuration serveur inactive ; mode local disponible."
        )
      );
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
      if (error) {
        setFeedback(error.message);
        return;
      }
      setFeedback(
        t(
          `تم إرسال رابط استعادة كلمة السر إلى ${email.trim()}.`,
          `Lien de réinitialisation envoyé à ${email.trim()}.`
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const handleOfflineGuest = () => {
    loginFarmer({
      fullName: t("مربّي (وضع محلي)", "Éleveur (Mode local)"),
      farmName: t("المزرعة المحلية", "Ferme locale"),
      governorate,
      email: "local@qati3i.app",
      offlineMode: true,
    });
    router.push("/");
  };

  const handleLogout = async () => {
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    logoutFarmer();
  };

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          {t("حساب الفلاح والمزرعة", "Compte Éleveur & Ferme")}
        </h1>
        <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-400">
          {isSupabaseConfigured()
            ? t(
                "سجّل دخولك لحفظ ومزامنة بيانات مزرعتك بأمان، أو استمر محلياً.",
                "Connectez-vous pour synchroniser votre ferme en sécurité, ou continuez localement."
              )
            : t(
                "سجّل دخولك أو أنشئ حساباً جديداً، أو استمر مباشرة بدون إنترنت على هاتفك.",
                "Connectez-vous, créez un compte ou continuez directement hors ligne."
              )}
        </p>
      </div>

      {farmerAccount && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-green-400 bg-green-50 p-4 text-xs dark:border-green-800 dark:bg-green-950/40">
          <div>
            <div className="font-extrabold text-[#14532D] dark:text-green-300">
              {farmerAccount.fullName} — {farmerAccount.farmName}
            </div>
            <div className="mt-0.5 text-slate-700 dark:text-slate-300">
              {farmerAccount.governorate} • {farmerAccount.email}
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-xl bg-amber-600 px-3 py-1.5 font-bold text-white"
          >
            {t("تسجيل الخروج", "Déconnexion")}
          </button>
        </div>
      )}

      <div className="grid grid-cols-3 gap-2 rounded-2xl border border-slate-300 bg-white p-1.5 text-xs font-bold dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          onClick={() => {
            setMode("login");
            setFeedback("");
          }}
          className={`rounded-xl py-2 transition ${
            mode === "login"
              ? "bg-[#14532D] text-white"
              : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          }`}
        >
          {t("تسجيل الدخول", "Connexion")}
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("register");
            setFeedback("");
          }}
          className={`rounded-xl py-2 transition ${
            mode === "register"
              ? "bg-[#14532D] text-white"
              : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          }`}
        >
          {t("حساب جديد", "Nouveau compte")}
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("forgot");
            setFeedback("");
          }}
          className={`rounded-xl py-2 transition ${
            mode === "forgot"
              ? "bg-[#14532D] text-white"
              : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          }`}
        >
          {t("نسيت كلمة السر؟", "Mot de passe oublié")}
        </button>
      </div>

      {feedback && (
        <div className="rounded-2xl border border-amber-400 bg-amber-50 p-3.5 text-xs font-bold text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
          {feedback}
        </div>
      )}

      {mode === "login" && (
        <form
          onSubmit={handleLogin}
          className="space-y-4 rounded-2xl border border-slate-300 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
        >
          <div>
            <label className="mb-1 block text-xs font-bold">{t("البريد الإلكتروني", "E-mail")}</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="farmer@example.tn"
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">{t("كلمة السر", "Mot de passe")}</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#14532D] py-2.5 text-xs font-bold text-white hover:bg-[#16A34A] disabled:opacity-60"
          >
            {loading
              ? t("جاري التحقق...", "Connexion en cours...")
              : t("دخول إلى المزرعة", "Se connecter")}
          </button>
        </form>
      )}

      {mode === "register" && (
        <form
          onSubmit={handleRegister}
          className="space-y-4 rounded-2xl border border-slate-300 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
        >
          <div>
            <label className="mb-1 block text-xs font-bold">{t("اسم الفلاح", "Nom complet")}</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={t("مثال: بلقاسم التونسي", "Ex: Belgacem")}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold">{t("اسم المزرعة", "Nom de la ferme")}</label>
              <input
                type="text"
                value={farmName}
                onChange={(e) => setFarmName(e.target.value)}
                placeholder={t("مثال: مزرعة البركة", "Ex: Ferme El Baraka")}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">{t("الولاية", "Gouvernorat")}</label>
              <select
                value={governorate}
                onChange={(e) => setGovernorate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
              >
                {GOVERNORATES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">{t("البريد الإلكتروني", "E-mail")}</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="farmer@example.tn"
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">{t("كلمة السر", "Mot de passe")}</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#16A34A] py-2.5 text-xs font-bold text-white hover:bg-[#14532D] disabled:opacity-60"
          >
            {loading
              ? t("جاري إنشاء الحساب...", "Création...")
              : t("إنشاء الحساب والبدء", "Créer le compte")}
          </button>
        </form>
      )}

      {mode === "forgot" && (
        <form
          onSubmit={handleForgot}
          className="space-y-4 rounded-2xl border border-slate-300 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
        >
          <div>
            <label className="mb-1 block text-xs font-bold">
              {t("أدخل البريد الإلكتروني لحسابك", "Saisissez l'e-mail du compte")}
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="farmer@example.tn"
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#14532D] py-2.5 text-xs font-bold text-white hover:bg-[#16A34A] disabled:opacity-60"
          >
            {loading
              ? t("جاري الإرسال...", "Envoi...")
              : t("إرسال رابط الاستعادة", "Envoyer le lien de récupération")}
          </button>
        </form>
      )}

      <div className="rounded-2xl border border-slate-300 bg-white p-4 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          onClick={handleOfflineGuest}
          className="w-full rounded-xl border border-slate-300 bg-slate-100 py-2.5 text-xs font-bold text-slate-900 transition hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
        >
          {t("المتابعة مباشرة بدون حساب (تخزين محلي)", "Continuer sans compte (Mode local)")}
        </button>
      </div>
    </div>
  );
}