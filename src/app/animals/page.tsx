"use client";
import Link from "next/link";


import { useMemo, useState } from "react";

const animals = [
  { id: "Q-0001", name: "نعجة 01", species: "أغنام", breed: "برقي", gender: "أنثى", age: "3 سنوات", status: "نشط" },
  { id: "Q-0002", name: "كبش 02", species: "أغنام", breed: "برقي", gender: "ذكر", age: "سنتان", status: "نشط" },
  { id: "Q-0003", name: "عنزة 03", species: "ماعز", breed: "محلي", gender: "أنثى", age: "سنة", status: "نشط" },
  { id: "Q-0004", name: "بقرة 04", species: "أبقار", breed: "محلي", gender: "أنثى", age: "4 سنوات", status: "حجر صحي" },
  { id: "Q-0005", name: "نعجة 05", species: "أغنام", breed: "برقي", gender: "أنثى", age: "سنتان", status: "نشط" },
];

export default function AnimalsPage() {
  const [search, setSearch] = useState("");
  const [species, setSpecies] = useState("الكل");
  const [status, setStatus] = useState("الكل");

  const filteredAnimals = useMemo(() => {
    return animals.filter((animal) => {
      const matchesSearch =
        `${animal.id} ${animal.name} ${animal.breed}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesSpecies =
        species === "الكل" || animal.species === species;

      const matchesStatus =
        status === "الكل" || animal.status === status;

      return matchesSearch && matchesSpecies && matchesStatus;
    });
  }, [search, species, status]);

  return (
    <main dir="rtl" className="min-h-screen bg-[#F8FAFC] p-4 text-[#1E293B] md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link href="/" className="text-sm text-green-700">الرئيسية ←</Link>
            <h1 className="mt-2 text-2xl font-extrabold">إدارة الحيوانات</h1>
            <p className="mt-2 text-sm text-slate-500">
              متابعة الحيوانات وبياناتها الأساسية
            </p>
          </div>

          <button
            onClick={() => alert("سيتم بناء نموذج إضافة الحيوان في الخطوة التالية")}
            className="rounded-xl bg-[#14532D] px-5 py-3 text-sm font-bold text-white hover:bg-[#166534]"
          >
            + إضافة حيوان
          </button>
        </header>

        <section className="grid grid-cols-2 gap-3 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
            <p className="text-xs text-slate-500">عدد النتائج المعروضة</p>
            <p className="mt-2 text-2xl font-extrabold">{filteredAnimals.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
            <p className="text-xs text-slate-500">الحيوانات النشطة</p>
            <p className="mt-2 text-2xl font-extrabold text-green-700">
              {animals.filter((a) => a.status === "نشط").length}
            </p>
          </div>
          <div className="col-span-2 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm md:col-span-1">
            <p className="text-xs text-slate-500">حيوانات في الحجر الصحي</p>
            <p className="mt-2 text-2xl font-extrabold text-amber-600">
              {animals.filter((a) => a.status === "حجر صحي").length}
            </p>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
          <h2 className="mb-4 font-bold">البحث والتصفية</h2>
          <div className="grid gap-3 md:grid-cols-3">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="ابحث بالرقم أو الاسم أو السلالة..."
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-green-600"
            />

            <select
              value={species}
              onChange={(event) => setSpecies(event.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
            >
              <option>الكل</option>
              <option>أغنام</option>
              <option>ماعز</option>
              <option>أبقار</option>
              <option>إبل</option>
              <option>خيول</option>
            </select>

            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
            >
              <option>الكل</option>
              <option>نشط</option>
              <option>حجر صحي</option>
            </select>
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
          <div className="border-b border-slate-100 p-5">
            <h2 className="font-extrabold">قائمة الحيوانات</h2>
            <p className="mt-1 text-xs text-slate-500">
              بيانات توضيحية وليست سجلات حقيقية
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-right text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="p-4">المعرف</th>
                  <th className="p-4">الاسم</th>
                  <th className="p-4">النوع</th>
                  <th className="p-4">السلالة</th>
                  <th className="p-4">الجنس</th>
                  <th className="p-4">العمر</th>
                  <th className="p-4">الحالة</th>
                </tr>
              </thead>
              <tbody>
                {filteredAnimals.map((animal) => (
                  <tr key={animal.id} className="border-t border-slate-100 hover:bg-green-50/40">
                    <td className="p-4 font-bold text-green-800">{animal.id}</td>
                    <td className="p-4 font-semibold">{animal.name}</td>
                    <td className="p-4">{animal.species}</td>
                    <td className="p-4">{animal.breed}</td>
                    <td className="p-4">{animal.gender}</td>
                    <td className="p-4">{animal.age}</td>
                    <td className="p-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-bold ${animal.status === "نشط" ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>
                        {animal.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {filteredAnimals.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-500">
                      لا توجد حيوانات تطابق البحث.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}


