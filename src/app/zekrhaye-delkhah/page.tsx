"use client";

/* بخش جدید: «ذکرهای دلخواه» — افزودن ذکر شخصی با تعداد و روزها + ذکرهای آماده */

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  HeartHandshake,
  Plus,
  Save,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { useStore } from "@/lib/store";
import {
  CUSTOM_CATEGORIES,
  PRESET_DHIKRS,
  PRESET_FILTER_CATEGORIES,
  QUICK_DAILY_COUNTS,
  QUICK_DAYS_COUNTS,
  customDhikrStats,
  type CustomDhikrCategory,
  type PresetDhikr,
} from "@/lib/custom-dhikr";
import { fa, formatHijri, formatJalali, fromKey, parseDigits } from "@/lib/dates";
import { Chip, Islimi, Reveal, SectionHead } from "@/components/ui";
import { CustomDhikrCard } from "@/components/custom-dhikr-card";
import { PageClockBadge } from "@/components/live-clock";

type Draft = {
  title: string;
  arabic: string;
  translation: string;
  intention: string;
  category: CustomDhikrCategory;
  dailyGoal: string;
  daysGoal: string;
};

const emptyDraft = (): Draft => ({
  title: "",
  arabic: "",
  translation: "",
  intention: "",
  category: "شخصی",
  dailyGoal: "100",
  daysGoal: "40",
});

type ListFilter = "all" | "pending" | "done-today" | "finished";

export default function ZekrhayeDelkhahPage() {
  const {
    store,
    ready,
    today,
    customDhikrs,
    customCounts,
    addCustomDhikr,
    updateCustomDhikr,
    removeCustomDhikr,
    customBump,
    customSet,
    customResetDay,
  } = useStore();

  const [formOpen, setFormOpen] = useState(false);
  const [draft, setDraft] = useState<Draft>(emptyDraft());
  const [listFilter, setListFilter] = useState<ListFilter>("all");
  const [presetCat, setPresetCat] = useState<string>("همه");
  const [presetQuery, setPresetQuery] = useState("");
  const [tuningId, setTuningId] = useState<string | null>(null);
  const [tuneDaily, setTuneDaily] = useState("100");
  const [tuneDays, setTuneDays] = useState("40");
  const [tuneIntention, setTuneIntention] = useState("");
  const [flash, setFlash] = useState<string | null>(null);

  const presetsRef = useRef<HTMLElement>(null);
  const myListRef = useRef<HTMLElement>(null);
  const flashTimer = useRef<number | null>(null);

  const notify = (msg: string) => {
    setFlash(msg);
    if (flashTimer.current) window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setFlash(null), 3200);
  };

  const summary = useMemo(() => {
    let doneToday = 0;
    let totalCount = 0;
    let finished = 0;
    customDhikrs.forEach((item) => {
      const st = customDhikrStats(customCounts[item.id], item, today);
      if (st.todayDone) doneToday += 1;
      if (st.allDaysDone) finished += 1;
      totalCount += st.totalCount;
    });
    return { doneToday, totalCount, finished };
  }, [customDhikrs, customCounts, today]);

  const addedPresetIds = useMemo(() => {
    const set = new Set<string>();
    customDhikrs.forEach((d) => {
      if (d.presetId) set.add(d.presetId);
    });
    return set;
  }, [customDhikrs]);

  const filteredMine = useMemo(() => {
    return customDhikrs.filter((item) => {
      if (listFilter === "all") return true;
      const st = customDhikrStats(customCounts[item.id], item, today);
      if (listFilter === "pending") return !st.todayDone && !st.allDaysDone;
      if (listFilter === "done-today") return st.todayDone;
      return st.allDaysDone;
    });
  }, [customDhikrs, customCounts, listFilter, today]);

  const filteredPresets = useMemo(() => {
    const q = presetQuery.trim();
    return PRESET_DHIKRS.filter((p) => {
      const catOk = presetCat === "همه" || p.category === presetCat;
      if (!catOk) return false;
      if (!q) return true;
      return (
        p.title.includes(q) ||
        p.arabic.includes(q) ||
        p.translation.includes(q) ||
        p.benefit.includes(q) ||
        p.category.includes(q)
      );
    });
  }, [presetCat, presetQuery]);

  const previewDaily = Math.max(1, parseDigits(draft.dailyGoal) || 0);
  const previewDays = Math.max(1, parseDigits(draft.daysGoal) || 0);

  const submitCustom = () => {
    const title = draft.title.trim();
    const arabic = draft.arabic.trim() || title;
    if (!title) return;
    const dailyGoal = Math.max(1, parseDigits(draft.dailyGoal) || 34);
    const daysGoal = Math.max(1, parseDigits(draft.daysGoal) || 30);
    addCustomDhikr({
      title,
      arabic,
      translation: draft.translation.trim() || undefined,
      intention: draft.intention.trim() || undefined,
      category: draft.category,
      dailyGoal,
      daysGoal,
      totalGoal: dailyGoal * daysGoal,
    });
    setDraft(emptyDraft());
    setFormOpen(false);
    setListFilter("all");
    notify(`«${title}» به ذکرهای دلخواه شما اضافه شد.`);
  };

  const quickAddPreset = (
    p: PresetDhikr,
    daily = p.dailyGoal,
    days = p.daysGoal,
    intention?: string
  ) => {
    const d = Math.max(1, daily);
    const y = Math.max(1, days);
    addCustomDhikr({
      presetId: p.id,
      title: p.title,
      arabic: p.arabic,
      translation: p.translation,
      intention: intention?.trim() || undefined,
      source: p.source,
      category: p.category,
      dailyGoal: d,
      daysGoal: y,
      totalGoal: d * y,
    });
    setTuningId(null);
    setTuneIntention("");
    setListFilter("all");
    notify(
      `«${p.title}» (${fa(d)} مرتبه در روز، ${fa(y)} روز) به فهرست شما اضافه شد.`
    );
  };

  const startTune = (p: PresetDhikr) => {
    if (tuningId === p.id) {
      setTuningId(null);
      return;
    }
    setTuningId(p.id);
    setTuneDaily(String(p.dailyGoal));
    setTuneDays(String(p.daysGoal));
    setTuneIntention("");
  };

  const now = fromKey(today);
  const hijriOffset = store.settings.rajab.hijriOffset ?? 0;
  const field =
    "w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-[14px] outline-none transition-colors focus:border-[#c9a227]";

  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-24 pt-10 sm:px-6">
      {/* ===== سربرگ ===== */}
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-bl from-[#073b2c] via-[#0b2a22] to-[#04231a] px-6 py-9 text-[#efe6d5] sm:px-9 sm:py-11">
        <img
          src="/images/shrine-carpets.jpg"
          alt="شبستان و کاشی‌کاری اسلامی"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-25"
          loading="eager"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(to left, rgba(4,35,26,0.95) 25%, rgba(4,35,26,0.75))",
          }}
        />
        <div className="tile-pattern pointer-events-none absolute inset-0 opacity-[0.1]" />

        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2.5 text-[11px] font-bold tracking-[0.28em] text-[#e9c766]">
              <HeartHandshake size={14} />
              CUSTOM DHIKR
            </div>
            <h1 className="mt-4 text-[clamp(2rem,5.5vw,3.3rem)] font-extrabold leading-tight">
              ذکرهای دلخواه
            </h1>
            <p className="mt-3 text-[14px] leading-8 text-[#b9cdc4]">
              هر ذکری که دوست دارید — همراه با تعداد روزانه، تعداد روزها (مثل
              چلهٔ ۴۰ روزه یا دورهٔ ۷ و ۳۰ روزه) و نیت شخصی — اضافه کنید؛ یا
              بدون نیاز به نوشتن، از فهرست ذکرهای آماده پایین صفحه انتخاب کنید.
              این بخش کاملاً مستقل از برنامهٔ روزانهٔ ماه رجب است.
            </p>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-3 text-[#a9bdb4]">
            <PageClockBadge />
            <div>
              <div className="text-[11px]">تاریخ شمسی</div>
              <div
                className="num mt-1 text-[13.5px] font-bold text-[#f7f2e8]"
                suppressHydrationWarning
              >
                {formatJalali(now, true)}
              </div>
            </div>
            <div>
              <div className="text-[11px]">تاریخ قمری</div>
              <div
                className="num mt-1 text-[13.5px] font-bold text-[#f7f2e8]"
                suppressHydrationWarning
              >
                {formatHijri(now, hijriOffset)}
              </div>
            </div>
          </div>
        </div>

        <div className="relative mt-7 h-px bg-gradient-to-l from-transparent via-[#c9a227]/70 to-transparent" />

        <div className="relative mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { k: "ذکرهای دلخواه من", v: fa(customDhikrs.length) },
            { k: "تکمیل‌شدهٔ امروز", v: fa(summary.doneToday) },
            { k: "مجموع ذکرهای ثبت‌شده", v: fa(summary.totalCount) },
            { k: "دوره‌های کامل‌شده", v: fa(summary.finished) },
          ].map((s) => (
            <div
              key={s.k}
              className="rounded-2xl border border-[#efe6d5]/15 bg-[#efe6d5]/[0.06] px-4 py-3.5 backdrop-blur-sm"
            >
              <div className="text-[10.5px] leading-4 text-[#a9bdb4]">
                {s.k}
              </div>
              <div className="num mt-1.5 text-[24px] font-extrabold leading-none text-[#e9c766]">
                {s.v}
              </div>
            </div>
          ))}
        </div>
      </header>

      {/* اعلان بازخورد */}
      <AnimatePresence>
        {flash && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#1e8b6a]/60 bg-[#1e8b6a]/12 px-5 py-3.5 text-[13.5px] font-bold text-[#0e5c46] dark:text-[#6fbfa4]"
          >
            <span className="flex items-center gap-2">
              <Check size={16} strokeWidth={3} />
              {flash}
            </span>
            <button
              type="button"
              onClick={() =>
                myListRef.current?.scrollIntoView({ behavior: "smooth" })
              }
              className="rounded-full border border-[#1e8b6a]/40 px-3 py-1 text-[12px] hover:bg-[#1e8b6a]/15"
            >
              مشاهدهٔ فهرست من
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== نوار دکمه‌های اصلی ===== */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => setFormOpen((v) => !v)}
            className="flex items-center gap-2 rounded-full bg-gradient-to-l from-[#8a6e1c] via-[#c9a227] to-[#e9c766] px-5 py-2.5 text-[13.5px] font-extrabold text-[#061710] shadow-[0_14px_30px_-18px_rgba(201,162,39,0.9)] transition-transform hover:-translate-y-0.5"
          >
            {formOpen ? <X size={16} /> : <Plus size={16} strokeWidth={2.8} />}
            {formOpen ? "بستن فرم" : "ساخت ذکر دلخواه جدید"}
          </button>
          <button
            type="button"
            onClick={() =>
              presetsRef.current?.scrollIntoView({ behavior: "smooth" })
            }
            className="flex items-center gap-2 rounded-full border border-[#0e5c46]/45 bg-[#0e5c46]/10 px-5 py-2.5 text-[13.5px] font-bold text-[#0e5c46] transition-colors hover:bg-[#0e5c46]/18 dark:border-[#6fbfa4]/40 dark:text-[#6fbfa4]"
          >
            <Sparkles size={15} />
            انتخاب از {fa(PRESET_DHIKRS.length)} ذکر آماده
          </button>
        </div>

        <Link
          href="/zekrhaye-khas"
          className="text-[12.5px] font-medium text-[var(--fg-2)] underline-offset-4 hover:text-[#c9a227] hover:underline"
        >
          مشاهدهٔ ذکرهای خاص ←
        </Link>
      </div>

      {/* ===== فرم ساخت ذکر دلخواه ===== */}
      <AnimatePresence>
        {formOpen && (
          <motion.section
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="mt-5 rounded-3xl border border-[#c9a227]/55 bg-[var(--panel-solid)] p-5 shadow-[0_24px_50px_-38px_rgba(201,162,39,0.7)] sm:p-7">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-[17px] font-extrabold">
                    افزودن ذکر دلخواه جدید
                  </h2>
                  <p className="mt-1 text-[12.5px] text-[var(--fg-2)]">
                    می‌توانید ذکر عربی یا فارسی بنویسید و تعداد روزانه و روزهای
                    مداومت را مشخص کنید (اعداد فارسی و انگلیسی هر دو پذیرفته
                    می‌شوند).
                  </p>
                </div>
              </div>
              <Islimi className="mt-3 h-6 w-36 opacity-75" />

              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <div>
                  <label
                    className="mb-1.5 block text-[12.5px] font-bold"
                    htmlFor="new-cd-title"
                  >
                    نام یا عنوان ذکر *
                  </label>
                  <input
                    id="new-cd-title"
                    className={field}
                    value={draft.title}
                    onChange={(e) =>
                      setDraft({ ...draft, title: e.target.value })
                    }
                    placeholder="مثلاً: صلوات نذری، یا قاضی‌الحاجات، سورهٔ واقعه"
                  />
                </div>

                <div>
                  <label
                    className="mb-1.5 block text-[12.5px] font-bold"
                    htmlFor="new-cd-cat"
                  >
                    دسته‌بندی
                  </label>
                  <select
                    id="new-cd-cat"
                    className={field}
                    value={draft.category}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        category: e.target.value as CustomDhikrCategory,
                      })
                    }
                  >
                    {CUSTOM_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label
                    className="mb-1.5 block text-[12.5px] font-bold"
                    htmlFor="new-cd-arabic"
                  >
                    متن ذکر (عربی یا فارسی — اگر خالی بماند، همان عنوان نمایش
                    داده می‌شود)
                  </label>
                  <textarea
                    id="new-cd-arabic"
                    rows={2}
                    dir="rtl"
                    className={`${field} font-arabic text-[17px] leading-9`}
                    value={draft.arabic}
                    onChange={(e) =>
                      setDraft({ ...draft, arabic: e.target.value })
                    }
                    placeholder="مثلاً: يَا قَاضِيَ الْحَاجَاتِ"
                  />
                </div>

                <div>
                  <label
                    className="mb-1.5 block text-[12.5px] font-bold"
                    htmlFor="new-cd-daily"
                  >
                    تعداد در هر روز *
                  </label>
                  <input
                    id="new-cd-daily"
                    inputMode="numeric"
                    className={`${field} num`}
                    value={draft.dailyGoal}
                    onChange={(e) =>
                      setDraft({ ...draft, dailyGoal: e.target.value })
                    }
                    placeholder="۱۰۰"
                  />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {QUICK_DAILY_COUNTS.map((n) => {
                      const active = parseDigits(draft.dailyGoal) === n;
                      return (
                        <button
                          key={n}
                          type="button"
                          onClick={() =>
                            setDraft({ ...draft, dailyGoal: String(n) })
                          }
                          className={`num rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                            active
                              ? "border-[#c9a227] bg-[#c9a227]/18 text-[#8a6e1c] dark:text-[#e9c766]"
                              : "border-[var(--line)] text-[var(--fg-2)] hover:border-[#c9a227]"
                          }`}
                        >
                          {fa(n)} مرتبه
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    className="mb-1.5 block text-[12.5px] font-bold"
                    htmlFor="new-cd-days"
                  >
                    تعداد روزها (مدت دوره / چله) *
                  </label>
                  <input
                    id="new-cd-days"
                    inputMode="numeric"
                    className={`${field} num`}
                    value={draft.daysGoal}
                    onChange={(e) =>
                      setDraft({ ...draft, daysGoal: e.target.value })
                    }
                    placeholder="۴۰"
                  />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {QUICK_DAYS_COUNTS.map((n) => {
                      const active = parseDigits(draft.daysGoal) === n;
                      return (
                        <button
                          key={n}
                          type="button"
                          onClick={() =>
                            setDraft({ ...draft, daysGoal: String(n) })
                          }
                          className={`num rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                            active
                              ? "border-[#c9a227] bg-[#c9a227]/18 text-[#8a6e1c] dark:text-[#e9c766]"
                              : "border-[var(--line)] text-[var(--fg-2)] hover:border-[#c9a227]"
                          }`}
                        >
                          {n === 40 ? "۴۰ روز (چله)" : `${fa(n)} روز`}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    className="mb-1.5 block text-[12.5px] font-bold"
                    htmlFor="new-cd-tr"
                  >
                    ترجمهٔ فارسی (اختیاری)
                  </label>
                  <input
                    id="new-cd-tr"
                    className={field}
                    value={draft.translation}
                    onChange={(e) =>
                      setDraft({ ...draft, translation: e.target.value })
                    }
                    placeholder="معنی ذکر…"
                  />
                </div>

                <div>
                  <label
                    className="mb-1.5 block text-[12.5px] font-bold"
                    htmlFor="new-cd-int"
                  >
                    نیت یا یادداشت شخصی (اختیاری)
                  </label>
                  <input
                    id="new-cd-int"
                    className={field}
                    value={draft.intention}
                    onChange={(e) =>
                      setDraft({ ...draft, intention: e.target.value })
                    }
                    placeholder="مثلاً: برای سلامتی خانواده یا بعد از نماز صبح"
                  />
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#0e5c46]/[0.07] px-4 py-3 text-[13px]">
                <span className="num text-[var(--fg-2)]">
                  خلاصهٔ برنامه:{" "}
                  <b className="text-[var(--fg)]">{fa(previewDaily)}</b> مرتبه
                  در روز ×{" "}
                  <b className="text-[var(--fg)]">{fa(previewDays)}</b> روز ={" "}
                  <b className="text-[#0e5c46] dark:text-[#e9c766]">
                    {fa(previewDaily * previewDays)} مرتبه در کل دوره
                  </b>
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={submitCustom}
                    disabled={!draft.title.trim()}
                    className="flex items-center gap-2 rounded-full bg-[#0e5c46] px-6 py-2.5 text-[13.5px] font-bold text-[#f7f2e8] transition-colors hover:bg-[#146b51] disabled:opacity-40"
                  >
                    <Save size={15} /> افزودن به فهرست من
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormOpen(false)}
                    className="rounded-full border border-[var(--line)] px-4 py-2.5 text-[13px]"
                  >
                    انصراف
                  </button>
                </div>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* ===== فهرست ذکرهای دلخواه کاربر ===== */}
      <section ref={myListRef} className="mt-10 scroll-mt-24">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[20px] font-extrabold">
            فهرست ذکرهای من{" "}
            <span className="num text-[14px] font-bold text-[#c9a227]">
              ({fa(customDhikrs.length)})
            </span>
          </h2>

          {customDhikrs.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "all", label: "همه" },
                  { id: "pending", label: "باقی‌ماندهٔ امروز" },
                  { id: "done-today", label: "تکمیل‌شدهٔ امروز" },
                  { id: "finished", label: "دورهٔ کامل‌شده" },
                ] as const
              ).map((f) => (
                <Chip
                  key={f.id}
                  active={listFilter === f.id}
                  onClick={() => setListFilter(f.id)}
                >
                  {f.label}
                </Chip>
              ))}
            </div>
          )}
        </div>

        <div
          className={`mt-5 transition-opacity duration-300 ${
            ready ? "opacity-100" : "opacity-60"
          }`}
        >
          {customDhikrs.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#c9a227]/45 bg-[var(--panel)] px-6 py-9 text-center">
              <Sparkles className="mx-auto text-[#c9a227]" size={24} />
              <h3 className="mt-3 text-[16px] font-extrabold">
                هنوز ذکر دلخواهی اضافه نکرده‌اید
              </h3>
              <p className="mx-auto mt-2 max-w-lg text-[13.5px] leading-7 text-[var(--fg-2)]">
                می‌توانید روی «ساخت ذکر دلخواه جدید» بزنید و ذکر خودتان را
                بنویسید، یا همین پایین از میان{" "}
                <b className="num text-[var(--fg)]">
                  {fa(PRESET_DHIKRS.length)} ذکر آماده
                </b>{" "}
                هر کدام را دوست دارید با یک کلیک اضافه کنید.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setFormOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0e5c46] px-5 py-2.5 text-[13.5px] font-bold text-[#f7f2e8] hover:bg-[#146b51]"
                >
                  <Plus size={15} /> نوشتن ذکر جدید
                </button>
                <button
                  type="button"
                  onClick={() =>
                    presetsRef.current?.scrollIntoView({ behavior: "smooth" })
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#c9a227]/60 px-5 py-2.5 text-[13.5px] font-bold text-[#8a6e1c] hover:bg-[#c9a227]/10 dark:text-[#e9c766]"
                >
                  دیدن ذکرهای آماده
                </button>
              </div>
            </div>
          ) : filteredMine.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[var(--line)] p-8 text-center text-[13.5px] text-[var(--fg-2)]">
              در این فیلتر ذکری وجود ندارد.{" "}
              <button
                type="button"
                onClick={() => setListFilter("all")}
                className="font-bold text-[#c9a227] underline"
              >
                نمایش همه
              </button>
            </div>
          ) : (
            <div className="grid gap-6 xl:grid-cols-2">
              {filteredMine.map((item, i) => (
                <Reveal
                  key={item.id}
                  delay={Math.min(i * 0.06, 0.24)}
                  y={14}
                  className={
                    filteredMine.length % 2 === 1 &&
                    i === filteredMine.length - 1
                      ? "xl:col-span-2"
                      : ""
                  }
                >
                  <CustomDhikrCard
                    item={item}
                    index={i}
                    per={customCounts[item.id]}
                    today={today}
                    onBump={(delta) => customBump(item.id, delta)}
                    onSet={(v) => customSet(item.id, v)}
                    onResetDay={() => customResetDay(item.id)}
                    onUpdate={(patch) => {
                      updateCustomDhikr(item.id, patch);
                      notify("تغییرات ذکر ذخیره شد.");
                    }}
                    onRemove={() => {
                      removeCustomDhikr(item.id);
                      notify(`«${item.title}» از فهرست حذف شد.`);
                    }}
                  />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ===== ذکرهای آماده برای افزودن سریع ===== */}
      <section ref={presetsRef} className="mt-16 scroll-mt-24">
        <SectionHead
          eyebrow="READY-TO-ADD LIBRARY"
          title="ذکرهای آماده برای افزودن سریع"
          desc="نیازی به تایپ کردن نیست! روی «افزودن سریع» بزنید تا با تعداد پیشنهادی اضافه شود، یا با «تنظیم تعداد و روزها» مقدار دلخواه خودتان را انتخاب کنید."
        />

        <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2">
            {PRESET_FILTER_CATEGORIES.map((c) => (
              <Chip
                key={c}
                active={presetCat === c}
                onClick={() => setPresetCat(c)}
              >
                {c}
              </Chip>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search
              size={15}
              className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--fg-2)]"
            />
            <input
              type="search"
              value={presetQuery}
              onChange={(e) => setPresetQuery(e.target.value)}
              placeholder="جستجو در ذکرهای آماده…"
              className="w-full rounded-full border border-[var(--line)] bg-[var(--panel-solid)] py-2 pl-4 pr-10 text-[13px] outline-none transition-colors focus:border-[#c9a227]"
            />
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {filteredPresets.map((p, i) => {
            const added = addedPresetIds.has(p.id);
            const tuning = tuningId === p.id;
            return (
              <Reveal key={p.id} delay={Math.min(i * 0.04, 0.2)} y={14}>
                <article className="flex h-full flex-col rounded-3xl border border-[var(--line)] bg-[var(--panel-solid)] p-5 transition-all duration-300 hover:border-[#c9a227]/55">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-block rounded-full border border-[#c9a227]/40 bg-[#c9a227]/10 px-2.5 py-0.5 text-[10.5px] font-bold text-[#8a6e1c] dark:text-[#e9c766]">
                        {p.category}
                      </span>
                      <h3 className="mt-2 text-[16px] font-extrabold">
                        {p.title}
                      </h3>
                    </div>
                    {added && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#1e8b6a]/12 px-2.5 py-1 text-[11px] font-bold text-[#1e8b6a] dark:text-[#6fbfa4]">
                        <Check size={12} strokeWidth={3} /> در فهرست شما
                      </span>
                    )}
                  </div>

                  <div className="mt-3 rounded-2xl border border-[#0e5c46]/15 bg-[#0e5c46]/[0.05] px-4 py-3 dark:bg-[#6fbfa4]/[0.05]">
                    <p
                      dir="rtl"
                      lang="ar"
                      className="font-arabic text-right text-[18px] leading-[2.2] text-[var(--fg)]"
                    >
                      {p.arabic}
                    </p>
                    <p className="mt-2 border-t border-dashed border-[var(--line)] pt-2 text-[12px] leading-6 text-[var(--fg-2)]">
                      {p.translation}
                    </p>
                  </div>

                  <p className="mt-3 text-[12.5px] leading-6 text-[var(--fg-2)]">
                    {p.benefit}
                  </p>

                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--fg-2)]">
                    <span className="num font-bold text-[var(--fg)]">
                      پیشنهادی: روزی {fa(p.dailyGoal)} مرتبه • {fa(p.daysGoal)}{" "}
                      روز
                    </span>
                    <span>منبع: {p.source}</span>
                  </div>

                  {tuning && (
                    <div className="anim-rise mt-3.5 space-y-2.5 rounded-2xl border border-[#c9a227]/45 bg-[#c9a227]/[0.08] p-3.5">
                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label
                            className="mb-1 block text-[11px] font-bold"
                            htmlFor={`td-${p.id}`}
                          >
                            تعداد در روز
                          </label>
                          <input
                            id={`td-${p.id}`}
                            inputMode="numeric"
                            value={tuneDaily}
                            onChange={(e) => setTuneDaily(e.target.value)}
                            className="num w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-2.5 py-1.5 text-[13.5px] font-bold outline-none focus:border-[#c9a227]"
                          />
                        </div>
                        <div>
                          <label
                            className="mb-1 block text-[11px] font-bold"
                            htmlFor={`ty-${p.id}`}
                          >
                            تعداد روزها
                          </label>
                          <input
                            id={`ty-${p.id}`}
                            inputMode="numeric"
                            value={tuneDays}
                            onChange={(e) => setTuneDays(e.target.value)}
                            className="num w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-2.5 py-1.5 text-[13.5px] font-bold outline-none focus:border-[#c9a227]"
                          />
                        </div>
                      </div>
                      <input
                        value={tuneIntention}
                        onChange={(e) => setTuneIntention(e.target.value)}
                        placeholder="نیت یا یادداشت (اختیاری)…"
                        className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-2.5 py-1.5 text-[12.5px] outline-none focus:border-[#c9a227]"
                      />
                      <div className="flex items-center justify-between gap-2">
                        <span className="num text-[11px] text-[var(--fg-2)]">
                          کل:{" "}
                          {fa(
                            Math.max(1, parseDigits(tuneDaily) || p.dailyGoal) *
                              Math.max(1, parseDigits(tuneDays) || p.daysGoal)
                          )}{" "}
                          مرتبه
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            quickAddPreset(
                              p,
                              parseDigits(tuneDaily) || p.dailyGoal,
                              parseDigits(tuneDays) || p.daysGoal,
                              tuneIntention
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#0e5c46] px-4 py-1.5 text-[12.5px] font-bold text-[#f7f2e8] hover:bg-[#146b51]"
                        >
                          <Plus size={14} /> افزودن با این تنظیمات
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="mt-auto flex flex-wrap gap-2 pt-4">
                    <button
                      type="button"
                      onClick={() => quickAddPreset(p)}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#0e5c46] px-4 py-2.5 text-[13px] font-bold text-[#f7f2e8] transition-colors hover:bg-[#146b51]"
                    >
                      <Plus size={15} />
                      {added ? "افزودن دوباره" : "افزودن سریع"}
                    </button>
                    <button
                      type="button"
                      onClick={() => startTune(p)}
                      className={`flex items-center justify-center gap-1.5 rounded-full border px-4 py-2.5 text-[12.5px] font-bold transition-colors ${
                        tuning
                          ? "border-[#c9a227] bg-[#c9a227]/12 text-[#8a6e1c] dark:text-[#e9c766]"
                          : "border-[var(--line)] text-[var(--fg-2)] hover:border-[#c9a227] hover:text-[var(--fg)]"
                      }`}
                    >
                      <SlidersHorizontal size={13} />
                      {tuning ? "بستن" : "تنظیم تعداد و روزها"}
                    </button>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        {filteredPresets.length === 0 && (
          <div className="mt-6 rounded-3xl border border-dashed border-[var(--line)] p-10 text-center text-[13.5px] text-[var(--fg-2)]">
            ذکری با این عبارت پیدا نشد. می‌توانید آن را با دکمهٔ «ساخت ذکر
            دلخواه جدید» در بالای صفحه اضافه کنید.
          </div>
        )}
      </section>
    </div>
  );
}
