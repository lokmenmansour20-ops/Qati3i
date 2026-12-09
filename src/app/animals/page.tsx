"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import * as XLSX from "xlsx";
import { useApp } from "@/components/AppProvider";
import { useFarm, type AnimalItem } from "@/components/FarmDataProvider";
import { computeAnimalLifecycle } from "@/lib/speciesRules";

const SPECIES_OPTIONS = [
  { ar: "أغنام", fr: "Ovins" },
  { ar: "ماعز", fr: "Caprins" },
  { ar: "أبقار", fr: "Bovins" },
  { ar: "إبل", fr: "Camelins" },
  { ar: "خيول", fr: "Équidés" },
];

const CUSTOM_BREED_OPTION = "__CUSTOM__";

const TUNISIAN_BREEDS_BY_SPECIES: Record<string, Array<{ ar: string; fr: string }>> = {
  "أغنام": [
    { ar: "البربري (ذيل القرص)", fr: "Barbarine" },
    { ar: "الغربي (ذيل رقيق)", fr: "Queue fine de l'Ouest" },
    { ar: "الثليبر", fr: "Noire de Thibar" },
    { ar: "الصحراوي / الجنوبي", fr: "Ovin du Sud" },
  ],
  "ماعز": [
    { ar: "الماعز المحلي التونسي", fr: "Caprin local tunisien" },
    { ar: "الماعز الصحراوي", fr: "Caprin saharien" },
    { ar: "الألبي", fr: "Alpine" },
    { ar: "الدمشقي", fr: "Damascène" },
  ],
  "أبقار": [
    { ar: "الفريزيان هولشتاين", fr: "Frisonne Holstein" },
    { ar: "البني السويسري", fr: "Brune des Alpes" },
    { ar: "التارانتاز", fr: "Tarentaise" },
    { ar: "البقر المحلي التونسي", fr: "Bovin local tunisien" },
  ],
  "إبل": [
    { ar: "الإبل الصحراوية التونسية", fr: "Camelin saharien tunisien" },
    { ar: "الإبل الساحلية / الشمالية", fr: "Camelin du Nord / Sahel" },
    { ar: "الإبل الجنوبية", fr: "Camelin du Sud" },
  ],
  "خيول": [
    { ar: "الحصان البربري التونسي", fr: "Barbe tunisien" },
    { ar: "الحصان العربي", fr: "Pur-sang arabe" },
    { ar: "الحصان العربي-البربري", fr: "Arabe-Barbe" },
  ],
};

type ImportedDraft = Omit<AnimalItem, "id" | "lastHealthAr" | "lastHealthFr">;

function birthDateFromAgeYears(ageYears: number): string {
  const now = new Date();
  const safeYears = Math.max(0, Math.min(45, ageYears));
  const totalMonths = Math.max(1, safeYears * 12);
  const d = new Date(Date.UTC(now.getFullYear(), now.getMonth() - totalMonths, now.getDate()));
  return d.toISOString().slice(0, 10);
}

function approximateAgeInMonths(birthDate: string): number {
  const parsed = new Date(birthDate);
  if (Number.isNaN(parsed.getTime())) return 0;
  const now = new Date();
  const months =
    (now.getFullYear() - parsed.getFullYear()) * 12 +
    (now.getMonth() - parsed.getMonth());
  return Math.max(0, months);
}

function normalizeSpecies(rawVal: string): { ar: string; fr: string } {
  const v = (rawVal || "").trim().toLowerCase();
  if (
    v.includes("إبل") ||
    v.includes("ابل") ||
    v.includes("جمل") ||
    v.includes("ناقة") ||
    v.includes("camel") ||
    v.includes("dromadaire")
  ) {
    return SPECIES_OPTIONS[3];
  }
  if (
    v.includes("خيل") ||
    v.includes("خيول") ||
    v.includes("حصان") ||
    v.includes("فرس") ||
    v.includes("horse") ||
    v.includes("equid") ||
    v.includes("cheval")
  ) {
    return SPECIES_OPTIONS[4];
  }
  if (
    v.includes("ماعز") ||
    v.includes("capr") ||
    v.includes("goat") ||
    v.includes("عنز") ||
    v.includes("جدي")
  ) {
    return SPECIES_OPTIONS[1];
  }
  if (
    v.includes("بقر") ||
    v.includes("أبقار") ||
    v.includes("ابقار") ||
    v.includes("bov") ||
    v.includes("cow") ||
    v.includes("عجل")
  ) {
    return SPECIES_OPTIONS[2];
  }
  return SPECIES_OPTIONS[0];
}

function normalizeGender(rawVal: string): "female" | "male" {
  const v = (rawVal || "").trim().toLowerCase();
  if (
    v.includes("ذكر") ||
    v.includes("male") ||
    v.includes("mâle") ||
    v.includes("كبش") ||
    v.includes("فحل") ||
    v === "m"
  ) {
    return "male";
  }
  return "female";
}

function parseAgeYearsFromRow(row: Record<string, unknown>): number {
  const keys = Object.keys(row);
  for (const k of keys) {
    const lk = k.toLowerCase();
    const val = Number(String(row[k] ?? "").replace(/[^\d.]/g, ""));
    if (!Number.isFinite(val) || val <= 0) continue;
    if (lk.includes("سنة") || lk.includes("عمر") || lk.includes("age") || lk.includes("an")) {
      return Math.min(45, Math.max(0, Math.round(val)));
    }
    if (lk.includes("شهر") || lk.includes("mois") || lk.includes("month")) {
      return Math.min(45, Math.max(0, Math.round(val / 12)));
    }
  }
  return 0;
}

function mapSpreadsheetRows(rows: Record<string, unknown>[]): ImportedDraft[] {
  const drafts: ImportedDraft[] = [];

  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i];
    const entries = Object.entries(row).map(([k, v]) => [k.trim(), String(v ?? "").trim()] as const);
    const nonEmpty = entries.filter(([, v]) => v.length > 0);
    if (nonEmpty.length === 0) continue;

    let name = "";
    let speciesText = "";
    let breedText = "";
    let genderText = "";

    for (const [k, v] of entries) {
      const lk = k.toLowerCase();
      if (
        !name &&
        (lk.includes("اسم") ||
          lk.includes("رقم") ||
          lk.includes("معرف") ||
          lk.includes("name") ||
          lk.includes("id") ||
          lk.includes("tag"))
      ) {
        name = v;
      }
      if (!speciesText && (lk.includes("نوع") || lk.includes("فصيلة") || lk.includes("species") || lk.includes("type"))) {
        speciesText = v;
      }
      if (!breedText && (lk.includes("سلالة") || lk.includes("race") || lk.includes("breed"))) {
        breedText = v;
      }
      if (!genderText && (lk.includes("جنس") || lk.includes("gender") || lk.includes("sexe") || lk.includes("sex"))) {
        genderText = v;
      }
    }

    if (!name) {
      name = nonEmpty[0][1];
    }
    if (!name) continue;

    const sp = normalizeSpecies(speciesText || nonEmpty.map(([, v]) => v).join(" "));
    const gender = normalizeGender(genderText || nonEmpty.map(([, v]) => v).join(" "));
    const years = parseAgeYearsFromRow(row);
    const birthDate = birthDateFromAgeYears(years);
    const defaultBreed = TUNISIAN_BREEDS_BY_SPECIES[sp.ar]?.[0]?.ar || "محلي";
    const finalBreed = breedText || defaultBreed;

    drafts.push({
      nameAr: name,
      nameFr: name,
      speciesAr: sp.ar,
      speciesFr: sp.fr,
      breedAr: finalBreed,
      breedFr: finalBreed,
      gender,
      birthDate,
      statusAr: "سليم",
      statusFr: "Sain",
      pregnant: false,
      weaned: true,
      sold: false,
      dead: false,
      matingHistory: [],
    });
  }

  return drafts;
}

function parsePdfLinesToDrafts(lines: string[]): ImportedDraft[] {
  const drafts: ImportedDraft[] = [];

  for (const rawLine of lines) {
    const line = rawLine.replace(/\s+/g, " ").trim();
    if (!line || line.length < 2) continue;
    if (/^(صفحة|page|\d+\s*\/\s*\d+|قائمة القطيع|تقرير)/i.test(line)) continue;

    const parts = line.split(/[|،,;:/\t-]+/).map((p) => p.trim()).filter(Boolean);
    const candidateName = parts[0] || line;
    if (!candidateName) continue;

    const sp = normalizeSpecies(line);
    const gender = normalizeGender(line);
    const ageMatch = line.match(/(\d{1,2})\s*(سنة|سنوات|ans|شهر|أشهر|mois)/i);
    let years = 0;
    if (ageMatch) {
      const num = Number(ageMatch[1]);
      const unit = ageMatch[2].toLowerCase();
      years = unit.includes("شهر") || unit.includes("mois") ? Math.max(0, Math.round(num / 12)) : num;
    }

    const defaultBreed = TUNISIAN_BREEDS_BY_SPECIES[sp.ar]?.[0]?.ar || "محلي";

    drafts.push({
      nameAr: candidateName,
      nameFr: candidateName,
      speciesAr: sp.ar,
      speciesFr: sp.fr,
      breedAr: defaultBreed,
      breedFr: defaultBreed,
      gender,
      birthDate: birthDateFromAgeYears(years),
      statusAr: "سليم",
      statusFr: "Sain",
      pregnant: false,
      weaned: true,
      sold: false,
      dead: false,
      matingHistory: [],
    });
  }

  return drafts;
}

async function extractDraftsFromPdfFile(file: File): Promise<ImportedDraft[]> {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const buffer = await file.arrayBuffer();
  const loadingTask = pdfjs.getDocument({ data: new Uint8Array(buffer) });
  const pdfDoc = await loadingTask.promise;

  const collectedLines: string[] = [];

  for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum += 1) {
    const page = await pdfDoc.getPage(pageNum);
    const textContent = await page.getTextContent();

    const rowsByY = new Map<number, string[]>();
    for (const item of textContent.items) {
      if (!("str" in item) || typeof item.str !== "string") continue;
      const text = item.str.trim();
      if (!text) continue;
      const y =
        "transform" in item && Array.isArray(item.transform)
          ? Math.round(Number(item.transform[5] || 0) / 6)
          : pageNum * 100;
      const arr = rowsByY.get(y) || [];
      arr.push(text);
      rowsByY.set(y, arr);
    }

    for (const [, tokens] of rowsByY) {
      collectedLines.push(tokens.join(" "));
    }
  }

  return parsePdfLinesToDrafts(collectedLines);
}

export default function AnimalsPage() {
  const { lang, t } = useApp();
  const { animals, addAnimal, addAnimalsBulk } = useFarm();

  const [name, setName] = useState("");
  const [speciesAr, setSpeciesAr] = useState("أغنام");
  const [selectedBreedOption, setSelectedBreedOption] = useState(
    TUNISIAN_BREEDS_BY_SPECIES["أغنام"][0].ar
  );
  const [customBreedText, setCustomBreedText] = useState("");
  const [gender, setGender] = useState<"female" | "male">("female");
  const [ageYears, setAgeYears] = useState("");
  const [filterMode, setFilterMode] = useState<"active" | "sold" | "dead" | "all">("active");
  const [speciesFilter, setSpeciesFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const [importDrafts, setImportDrafts] = useState<ImportedDraft[]>([]);
  const [importFileName, setImportFileName] = useState("");
  const [importStatus, setImportStatus] = useState("");
  const [importingBusy, setImportingBusy] = useState(false);

  const availableBreeds = useMemo(
    () => TUNISIAN_BREEDS_BY_SPECIES[speciesAr] || [],
    [speciesAr]
  );

  const handleSpeciesChange = (nextSpeciesAr: string) => {
    setSpeciesAr(nextSpeciesAr);
    const firstBreed = TUNISIAN_BREEDS_BY_SPECIES[nextSpeciesAr]?.[0]?.ar || "";
    setSelectedBreedOption(firstBreed);
    setCustomBreedText("");
  };

  const handleBreedSelectChange = (nextVal: string) => {
    setSelectedBreedOption(nextVal);
    if (nextVal !== CUSTOM_BREED_OPTION) {
      setCustomBreedText("");
    }
  };

  const duplicateCountForCurrentName = useMemo(() => {
    const trimmed = name.trim().toLowerCase();
    if (!trimmed) return 0;
    return animals.filter(
      (a) => a.nameAr.trim().toLowerCase() === trimmed || a.nameFr.trim().toLowerCase() === trimmed
    ).length;
  }, [animals, name]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const sp = SPECIES_OPTIONS.find((s) => s.ar === speciesAr) || SPECIES_OPTIONS[0];
    const parsedYears = ageYears.trim() === "" ? 0 : Math.max(0, Math.min(45, Number(ageYears) || 0));
    const approxBirth = birthDateFromAgeYears(parsedYears);
    const nextNum = (animals.length + 1).toString().padStart(4, "0");

    const finalBreed =
      selectedBreedOption === CUSTOM_BREED_OPTION
        ? customBreedText.trim() || (availableBreeds[0]?.ar ?? "محلي")
        : selectedBreedOption.trim() || (availableBreeds[0]?.ar ?? "محلي");

    addAnimal({
      id: `Q-${nextNum}`,
      nameAr: name.trim(),
      nameFr: name.trim(),
      speciesAr: sp.ar,
      speciesFr: sp.fr,
      breedAr: finalBreed,
      breedFr: finalBreed,
      gender,
      birthDate: approxBirth,
      statusAr: "سليم",
      statusFr: "Sain",
      pregnant: false,
      weaned: true,
      sold: false,
      dead: false,
      matingHistory: [],
    });
    setName("");
    setAgeYears("");
    if (selectedBreedOption === CUSTOM_BREED_OPTION) {
      setCustomBreedText("");
    }
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportingBusy(true);
    setImportStatus("");
    setImportFileName(file.name);

    try {
      const lowerName = file.name.toLowerCase();
      let parsedDrafts: ImportedDraft[] = [];

      if (lowerName.endsWith(".pdf")) {
        parsedDrafts = await extractDraftsFromPdfFile(file);
      } else {
        const buffer = await file.arrayBuffer();
        const workbook = XLSX.read(buffer, { type: "array" });
        const firstSheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[firstSheetName];
        const jsonRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });
        parsedDrafts = mapSpreadsheetRows(jsonRows);
      }

      setImportDrafts(parsedDrafts);
      if (parsedDrafts.length === 0) {
        setImportStatus(
          t(
            "لم يتم العثور على رؤوس قطيع قابلة للقراءة في الملف. تأكد من وجود أسماء أو أرقام للحيوانات.",
            "Aucun animal détecté dans ce fichier."
          )
        );
      } else {
        setImportStatus(
          t(
            `تم قراءة ${parsedDrafts.length} رأس من الملف (${file.name}). اضغط على "إدخال الرؤوس للقطيع" لتأكيد الإضافة.`,
            `${parsedDrafts.length} têtes détectées dans ${file.name}. Cliquez pour importer.`
          )
        );
      }
    } catch {
      setImportDrafts([]);
      setImportStatus(
        t(
          "تعذر قراءة الملف. جرّب ملف Excel (.xlsx / .xls) أو CSV أو PDF نصي واضح.",
          "Impossible de lire le fichier (Excel / CSV / PDF)."
        )
      );
    } finally {
      setImportingBusy(false);
      e.target.value = "";
    }
  };

  const handleConfirmBulkImport = () => {
    if (importDrafts.length === 0) return;
    const addedCount = addAnimalsBulk(importDrafts);
    setImportDrafts([]);
    setImportStatus(
      t(
        `تم إدخال ${addedCount} رأس بنجاح إلى القطيع (مع السماح بالأسماء المكررة وتوليد معرف فريد لكل رأس).`,
        `${addedCount} têtes importées avec succès.`
      )
    );
  };

  const visibleAnimals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return animals.filter((a) => {
      if (filterMode === "sold" && !a.sold) return false;
      if (filterMode === "dead" && !a.dead) return false;
      if (filterMode === "active" && (a.sold || a.dead)) return false;

      if (speciesFilter !== "all" && a.speciesAr !== speciesFilter) return false;

      if (q) {
        const haystack = [
          a.id,
          a.nameAr,
          a.nameFr,
          a.speciesAr,
          a.speciesFr,
          a.breedAr,
          a.breedFr,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [animals, filterMode, speciesFilter, searchQuery]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {t("إدارة القطيع", "Gestion du Troupeau")}
          </h1>
          <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-400">
            {t(
              "إضافة الحيوان وتحديد الفصيلة والسلالة والعمر بالسنوات، مع التصفية والبحث واستيراد الملفات.",
              "Ajoutez des animaux avec espèce, race et âge en années, filtrez par espèce et importez des fichiers."
            )}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-300 bg-white p-1 text-xs font-bold dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setFilterMode("active")}
            className={`rounded-lg px-2.5 py-1.5 ${
              filterMode === "active" ? "bg-[#14532D] text-white" : "text-slate-700 dark:text-slate-300"
            }`}
          >
            {t("النشط", "Actifs")}
          </button>
          <button
            type="button"
            onClick={() => setFilterMode("sold")}
            className={`rounded-lg px-2.5 py-1.5 ${
              filterMode === "sold" ? "bg-[#14532D] text-white" : "text-slate-700 dark:text-slate-300"
            }`}
          >
            {t("المُباع", "Vendus")}
          </button>
          <button
            type="button"
            onClick={() => setFilterMode("dead")}
            className={`rounded-lg px-2.5 py-1.5 ${
              filterMode === "dead" ? "bg-[#14532D] text-white" : "text-slate-700 dark:text-slate-300"
            }`}
          >
            {t("النافق", "Décédés")}
          </button>
          <button
            type="button"
            onClick={() => setFilterMode("all")}
            className={`rounded-lg px-2.5 py-1.5 ${
              filterMode === "all" ? "bg-[#14532D] text-white" : "text-slate-700 dark:text-slate-300"
            }`}
          >
            {t("الكل", "Tous")}
          </button>
        </div>
      </div>

      {/* نموذج إضافة حيوان فردي */}
      <form
        onSubmit={handleAdd}
        className="space-y-2 rounded-2xl border border-slate-300 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="grid gap-3 sm:grid-cols-6">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t("اسم أو رقم الحيوان", "Nom / Numéro")}
            className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />

          <select
            value={speciesAr}
            onChange={(e) => handleSpeciesChange(e.target.value)}
            className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            {SPECIES_OPTIONS.map((s) => (
              <option key={s.ar} value={s.ar}>
                {lang === "ar" ? s.ar : s.fr}
              </option>
            ))}
          </select>

          <select
            value={selectedBreedOption}
            onChange={(e) => handleBreedSelectChange(e.target.value)}
            className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            {availableBreeds.map((b) => (
              <option key={b.ar} value={b.ar}>
                {lang === "ar" ? b.ar : b.fr}
              </option>
            ))}
            <option value={CUSTOM_BREED_OPTION}>
              {t("سلالة أخرى (كتابة)", "Autre race (saisie)")}
            </option>
          </select>

          <select
            value={gender}
            onChange={(e) => setGender(e.target.value as "female" | "male")}
            className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="female">{t("أنثى", "Femelle")}</option>
            <option value="male">{t("ذكر", "Mâle")}</option>
          </select>

          <input
            type="number"
            min="0"
            max="45"
            value={ageYears}
            onChange={(e) => setAgeYears(e.target.value)}
            placeholder={t("العمر (بالسنوات)", "Âge (années)")}
            className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />

          <button
            type="submit"
            className="rounded-xl bg-[#14532D] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#16A34A]"
          >
            {t("+ إضافة للقطيع", "+ Ajouter")}
          </button>
        </div>

        {selectedBreedOption === CUSTOM_BREED_OPTION && (
          <div className="pt-1">
            <input
              type="text"
              value={customBreedText}
              onChange={(e) => setCustomBreedText(e.target.value)}
              placeholder={t("اكتب اسم السلالة الأخرى هنا", "Saisissez le nom de la race")}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
        )}

        {duplicateCountForCurrentName > 0 && (
          <div className="rounded-xl border border-amber-400 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
            {t(
              `تنبيه: هذا الاسم موجود مسبقاً في القطيع (${duplicateCountForCurrentName} مرة). يمكنك الاستمرار وإضافته بنفس الاسم دون حظر.`,
              `Attention : ce nom existe déjà (${duplicateCountForCurrentName}x). L'ajout reste autorisé.`
            )}
          </div>
        )}
      </form>

      {/* شريط التصفية حسب الفصيلة والبحث بالاسم أو السلالة أو المعرف */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-300 bg-white p-3.5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
          <button
            type="button"
            onClick={() => setSpeciesFilter("all")}
            className={`rounded-xl px-3 py-1.5 transition ${
              speciesFilter === "all"
                ? "bg-[#14532D] text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            {t("كل الفصائل", "Toutes espèces")}
          </button>
          {SPECIES_OPTIONS.map((sp) => (
            <button
              key={sp.ar}
              type="button"
              onClick={() => setSpeciesFilter(sp.ar)}
              className={`rounded-xl px-3 py-1.5 transition ${
                speciesFilter === sp.ar
                  ? "bg-[#14532D] text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              {lang === "ar" ? sp.ar : sp.fr}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("بحث بالاسم أو السلالة أو المعرف...", "Recherche nom / race / ID...")}
            className="w-64 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
          <span className="rounded-xl bg-green-100 px-3 py-2 text-xs font-extrabold text-[#14532D] dark:bg-green-950 dark:text-green-300">
            {visibleAnimals.length} {t("رأس", "têtes")}
          </span>
        </div>
      </div>

      {/* استيراد ملفات القطيع Excel / CSV / PDF */}
      <div className="space-y-3 rounded-2xl border border-slate-300 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
              {t("استيراد قطيع من ملف (Excel / CSV / PDF)", "Importer un troupeau (Excel / CSV / PDF)")}
            </h2>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
              {t(
                "مناسب لقوائم 100 أو 200 رأس وأكثر. يقرأ الاسم والفصيلة والسلالة والجنس والعمر ويدخلها دفعة واحدة.",
                "Idéal pour 100 à 200+ têtes en un seul lot."
              )}
            </p>
          </div>

          <label className="cursor-pointer rounded-xl border border-[#14532D] bg-green-50 px-3.5 py-2 text-xs font-bold text-[#14532D] transition hover:bg-green-100 dark:border-green-700 dark:bg-green-950/50 dark:text-green-300">
            {importingBusy
              ? t("جاري قراءة الملف...", "Lecture en cours...")
              : t("اختيار ملف (.xlsx / .csv / .pdf)", "Choisir un fichier")}
            <input
              type="file"
              accept=".xlsx,.xls,.csv,.pdf"
              onChange={handleFileSelected}
              disabled={importingBusy}
              className="hidden"
            />
          </label>
        </div>

        {importStatus && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200">
            {importStatus}
          </div>
        )}

        {importDrafts.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-green-300 bg-green-50/70 p-3 dark:border-green-800 dark:bg-green-950/30">
            <div className="text-xs font-bold text-[#14532D] dark:text-green-300">
              {t(
                `جاهز للإدخال: ${importDrafts.length} رأس من الملف ${importFileName}`,
                `Prêt à importer : ${importDrafts.length} têtes (${importFileName})`
              )}
            </div>
            <button
              type="button"
              onClick={handleConfirmBulkImport}
              className="rounded-xl bg-[#14532D] px-4 py-2 text-xs font-bold text-white hover:bg-[#16A34A]"
            >
              {t(`إدخال ${importDrafts.length} رأس للقطيع`, `Importer ${importDrafts.length} têtes`)}
            </button>
          </div>
        )}
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="border-b border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-300">
              <tr>
                <th className="px-4 py-3 text-start font-bold">{t("المعرف", "ID")}</th>
                <th className="px-4 py-3 text-start font-bold">{t("الاسم", "Nom")}</th>
                <th className="px-4 py-3 text-start font-bold">{t("الفصيلة / الجنس", "Espèce / Sexe")}</th>
                <th className="px-4 py-3 text-start font-bold">{t("السلالة", "Race")}</th>
                <th className="px-4 py-3 text-start font-bold">{t("العمر التقريبي", "Âge approx.")}</th>
                <th className="px-4 py-3 text-start font-bold">{t("الحالة", "Statut")}</th>
                <th className="px-4 py-3 text-start font-bold">{t("البطاقة", "Fiche")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {visibleAnimals.map((a) => {
                void computeAnimalLifecycle({
                  speciesAr: a.speciesAr,
                  birthDate: a.birthDate,
                  pregnant: a.pregnant,
                  matingDate: a.matingDate,
                  weaned: a.weaned,
                });
                const approxMonths = approximateAgeInMonths(a.birthDate);
                return (
                  <tr key={a.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-extrabold text-[#14532D] dark:text-green-400">{a.id}</td>
                    <td className="px-4 py-3 font-bold">{lang === "ar" ? a.nameAr : a.nameFr}</td>
                    <td className="px-4 py-3">
                      {lang === "ar" ? a.speciesAr : a.speciesFr} •{" "}
                      {a.gender === "female" ? t("أنثى", "Femelle") : t("ذكر", "Mâle")}
                    </td>
                    <td className="px-4 py-3 font-medium">
                      {lang === "ar" ? a.breedAr || "محلي" : a.breedFr || "Local"}
                    </td>
                    <td className="px-4 py-3 font-medium">
                      {approxMonths} {t("شهر", "mois")}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-[11px] font-bold text-[#14532D] dark:bg-green-950 dark:text-green-300">
                        {lang === "ar" ? a.statusAr : a.statusFr}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/animals/${a.id}`}
                        className="rounded-lg border border-slate-300 px-2.5 py-1 text-[11px] font-bold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                      >
                        {t("فتح البطاقة", "Ouvrir")}
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}