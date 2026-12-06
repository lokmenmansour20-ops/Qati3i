
const stats = [
  { icon: "🐑", label: "إجمالي الحيوانات", value: "248", detail: "في جميع الحظائر", color: "bg-green-50" },
  { icon: "🤰", label: "الحيوانات الحوامل", value: "36", detail: "تحتاج إلى متابعة", color: "bg-amber-50" },
  { icon: "🥛", label: "إنتاج الحليب", value: "128 لتر", detail: "الإنتاج اليومي", color: "bg-blue-50" },
  { icon: "🌾", label: "مخزون الأعلاف", value: "1,250 كغ", detail: "الكمية المتاحة", color: "bg-orange-50" },
];

const menu = [
  ["⌂", "الرئيسية"],
  ["🐑", "الحيوانات"],
  ["♡", "الصحة والبيطرة"],
  ["♧", "التكاثر والولادات"],
  ["🌾", "الأعلاف والتغذية"],
  ["▤", "الإنتاج والمبيعات"],
  ["د.ت", "المالية والحسابات"],
  ["▥", "التقارير"],
];

const activities = [
  ["🐑", "إضافة حيوان جديد", "نعجة رقم Q-0249", "منذ 20 دقيقة"],
  ["💉", "تسجيل عملية تلقيح", "الحظيرة الرئيسية", "منذ ساعة"],
  ["🌾", "تسجيل استهلاك العلف", "45 كغ من العلف المركز", "اليوم 09:30"],
];

const reminders = [
  ["موعد تلقيح", "5 حيوانات — غداً", "border-amber-400"],
  ["متابعة حالة صحية", "حيوان واحد يحتاج إلى فحص", "border-red-400"],
  ["مخزون الأعلاف", "تحقق من الكمية المتبقية", "border-blue-400"],
];

export default function Home() {
  return (
    <main dir="rtl" className="min-h-screen bg-[#F8FAFC] text-[#1E293B]">
      <aside className="fixed right-0 top-0 z-30 hidden h-screen w-64 flex-col bg-[#14532D] p-5 text-white lg:flex">
        <div className="mb-10 flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-2xl text-[#14532D]">🐑</div>
          <div>
            <div className="text-2xl font-extrabold">قطيعي</div>
            <div className="text-xs text-green-100">Qati3i · إدارة المزرعة</div>
          </div>
        </div>

        <p className="mb-3 text-xs font-bold text-green-200">القائمة الرئيسية</p>
        <nav className="flex flex-col gap-2">
          {menu.map(([icon, label, href], index) => (
  <a key={label} href={href} className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${index === 0 ? "bg-white font-bold text-[#14532D]" : "text-green-50 hover:bg-white/10"}`}>
              <span className="w-6 text-center text-lg">{icon}</span>
              {label}
            </a>
          ))}
        </nav>

        <div className="mt-auto rounded-2xl border border-white/15 bg-white/10 p-4">
          <div className="mb-2 text-sm font-bold">مركز المساعدة</div>
          <p className="text-xs leading-6 text-green-100">نساعدك على إدارة مزرعتك بسهولة.</p>
        </div>
      </aside>

      <div className="min-h-screen lg:mr-64">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur md:px-8">
          <div>
            <p className="text-xs text-slate-500">مساحة العمل / الرئيسية</p>
            <h1 className="mt-1 text-lg font-extrabold">لوحة التحكم</h1>
          </div>
          <div className="flex items-center gap-3">
            <button aria-label="التنبيهات" className="relative grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-lg">
              🔔
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
            </button>
            <div className="hidden sm:block">
              <p className="text-sm font-bold">المربي</p>
              <p className="text-xs text-slate-500">مدير المزرعة</p>
            </div>
            <div className="grid h-10 w-10 place-items-center rounded-full bg-green-100 font-bold text-[#14532D]">م</div>
          </div>
        </header>

        <div className="space-y-6 p-4 pb-24 md:p-8 md:pb-8">
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-l from-[#14532D] to-[#23834B] p-6 text-white md:p-8">
            <div className="relative z-10 max-w-xl">
              <p className="mb-2 text-sm text-green-100">مرحباً بك</p>
              <h2 className="text-2xl font-extrabold md:text-3xl">أهلاً بك في قطيعي 👋</h2>
              <p className="mt-3 text-sm leading-7 text-green-50">تابع قطيعك ومزرعتك من مكان واحد. كل تفاصيل العمل اليومي أصبحت أقرب وأسهل.</p>
              <button className="mt-5 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#14532D]">عرض تفاصيل المزرعة</button>
            </div>
            <div className="pointer-events-none absolute -left-5 -top-10 text-[150px] opacity-15">🐑</div>
          </section>

          <section>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-extrabold">ملخص المزرعة</h2>
                <p className="mt-1 text-xs text-slate-500">نظرة سريعة على أهم المؤشرات</p>
              </div>
              <span className="rounded-lg bg-green-50 px-3 py-2 text-xs font-semibold text-green-800">بيانات تجريبية</span>
            </div>
            <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
              {stats.map((stat) => (
                <article key={stat.label} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm md:p-5">
                  <div className={`grid h-10 w-10 place-items-center rounded-xl text-xl ${stat.color}`}>{stat.icon}</div>
                  <p className="mt-4 text-2xl font-extrabold md:text-3xl">{stat.value}</p>
                  <p className="mt-1 text-sm font-bold">{stat.label}</p>
                  <p className="mt-1 text-xs text-slate-500">{stat.detail}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="grid gap-5 xl:grid-cols-3">
            <article className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm xl:col-span-2">
              <h2 className="font-extrabold">متابعة الإنتاج</h2>
              <p className="mt-1 text-xs text-slate-500">إنتاج الحليب — مثال توضيحي</p>
              <div className="mt-8 flex h-44 items-end justify-around gap-3 border-b border-slate-100 px-2">
                {[48, 68, 55, 82, 65, 92, 75].map((height, index) => (
                  <div key={index} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                    <div className="w-full max-w-12 rounded-t-lg bg-[#16A34A]" style={{ height: `${height}%` }} />
                    <span className="pb-2 text-xs text-slate-400">{["س", "ح", "ن", "ث", "ر", "خ", "ج"][index]}</span>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-center text-xs text-slate-500">رسم تجريبي — سيرتبط بسجلات الإنتاج لاحقاً</p>
            </article>

            <article className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <h2 className="font-extrabold">التنبيهات القادمة</h2>
              <p className="mt-1 text-xs text-slate-500">أمور تستحق المتابعة</p>
              <div className="mt-5 space-y-3">
                {reminders.map(([title, detail, color]) => (
                  <div key={title} className={`rounded-xl border-r-4 bg-slate-50 p-3 ${color}`}>
                    <p className="text-sm font-bold">{title}</p>
                    <p className="mt-1 text-xs text-slate-500">{detail}</p>
                  </div>
                ))}
              </div>
            </article>
          </section>

          <section className="grid gap-5 xl:grid-cols-3">
            <article className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm xl:col-span-2">
              <h2 className="font-extrabold">آخر الأنشطة</h2>
              <div className="mt-4 divide-y divide-slate-100">
                {activities.map(([icon, title, detail, time]) => (
                  <div key={title} className="flex items-center gap-3 py-4">
                    <div className="grid h-11 w-11 place-items-center rounded-xl bg-green-50 text-xl">{icon}</div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold">{title}</p>
                      <p className="mt-1 text-xs text-slate-500">{detail}</p>
                    </div>
                    <p className="whitespace-nowrap text-xs text-slate-400">{time}</p>
                  </div>
                ))}
              </div>
            </article>

            <article className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <h2 className="font-extrabold">إجراءات سريعة</h2>
              <p className="mt-1 text-xs text-slate-500">اختصارات للعمليات اليومية</p>
              <div className="mt-5 grid grid-cols-2 gap-3">
                {[
                  ["＋", "إضافة حيوان"],
                  ["♡", "تسجيل علاج"],
                  ["🌾", "إضافة علف"],
                  ["د.ت", "تسجيل مصروف"],
                ].map(([icon, label]) => (
                  <button key={label} className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 p-3 text-sm font-bold transition hover:border-green-500 hover:bg-green-50">
                    <span className="text-2xl text-green-700">{icon}</span>
                    {label}
                  </button>
                ))}
              </div>
            </article>
          </section>

          <footer className="rounded-2xl bg-green-50 px-4 py-3 text-center text-xs leading-6 text-green-900">
            🛡️ قطيعي — ستظهر حالة المزامنة والنسخ الاحتياطي بعد ربط الخدمات.
          </footer>
        </div>
      </div>

     const menu = [
  ["⌂", "الرئيسية", "/"],
  ["🐑", "الحيوانات", "/animals"],
  ["♡", "الصحة والبيطرة", "/health"],
  ["♧", "التكاثر والولادات", "/breeding"],
  ["🌾", "الأعلاف والتغذية", "/feeding"],
  ["▤", "الإنتاج والمبيعات", "/production"],
  ["د.ت", "المالية والحسابات", "/finance"],
  ["▥", "التقارير", "/reports"],
];
    </main>
  );
}
