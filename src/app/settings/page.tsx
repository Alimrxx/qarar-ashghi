"use client";

import { useState } from "react";
import {
  Moon,
  Sun,
  Plus,
  Trash2,
  Save,
  AlertTriangle,
  Timer,
  Database,
  Clock,
  Download,
  Images,
} from "lucide-react";
import { useStore, DEFAULT_DHIKRS } from "@/lib/store";
import {
  fa,
  formatGregorian,
  formatHijri,
  formatJalali,
  fromKey,
  getRajabWindow,
  parseDigits,
} from "@/lib/dates";
import { Islimi, Reveal, SectionHead, Skeleton } from "@/components/ui";
import { HeaderClock } from "@/components/live-clock";

type Draft = {
  name: string;
  arabic: string;
  translation: string;
  daily: string;
  totalMonth: string;
  minutes: string;
};

const emptyDraft = (): Draft => ({
  name: "",
  arabic: "",
  translation: "",
  daily: "",
  totalMonth: "",
  minutes: "",
});

export default function SettingsPage() {
  const {
    store,
    ready,
    today,
    setSettings,
    updateDhikr,
    addDhikr,
    removeDhikr,
    resetAll,
    clearDays,
  } = useStore();
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>(emptyDraft());
  const [adding, setAdding] = useState(false);
  const [newDhikr, setNewDhikr] = useState<Draft>(emptyDraft());
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);

  if (!ready) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 pb-24 pt-10 sm:px-6">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="mt-6 h-72 w-full rounded-3xl" />
      </div>
    );
  }

  const now = fromKey(today);
  const hijriOffset = store.settings.rajab.hijriOffset ?? 0;
  const clockZone = store.settings.clockZone ?? "tehran";
  const w = getRajabWindow(now, store.settings.rajab);

  const flash = (msg: string) => {
    setSaved(msg);
    window.setTimeout(() => setSaved(null), 2600);
  };

  const startEdit = (id: string) => {
    const d = store.dhikrs.find((x) => x.id === id);
    if (!d) return;
    setEditing(id);
    setDraft({
      name: d.name,
      arabic: d.arabic,
      translation: d.translation ?? "",
      daily: String(d.daily),
      totalMonth: String(d.totalMonth),
      minutes: String(d.minutes),
    });
  };

  const saveEdit = (id: string) => {
    updateDhikr(id, {
      name: draft.name.trim() || "ذکر بدون نام",
      arabic: draft.arabic.trim(),
      translation: draft.translation.trim() || undefined,
      daily: Math.max(0, parseDigits(draft.daily) || 0),
      totalMonth: Math.max(0, parseDigits(draft.totalMonth) || 0),
      minutes: Math.max(0, parseDigits(draft.minutes) || 0),
    });
    setEditing(null);
    flash("ذکر با موفقیت ویرایش شد");
  };

  const submitNew = () => {
    if (!newDhikr.name.trim() || !newDhikr.arabic.trim()) return;
    addDhikr({
      id: `custom-${Date.now().toString(36)}`,
      name: newDhikr.name.trim(),
      arabic: newDhikr.arabic.trim(),
      translation: newDhikr.translation.trim() || undefined,
      daily: Math.max(1, parseDigits(newDhikr.daily) || 10),
      totalMonth: Math.max(1, parseDigits(newDhikr.totalMonth) || 300),
      minutes: Math.max(1, parseDigits(newDhikr.minutes) || 1),
      core: false,
    });
    setNewDhikr(emptyDraft());
    setAdding(false);
    flash("ذکر جدید اضافه شد");
  };

  const field =
    "w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-[14px] outline-none transition-colors focus:border-[#c9a227]";

  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-24 pt-10 sm:px-6">
      <SectionHead
        eyebrow="SETTINGS"
        title="تنظیمات"
        desc="شخصی‌سازی برنامهٔ روزانه، تاریخ شروع ماه رجب، ظاهر سایت و مدیریت اطلاعات ثبت‌شده."
      />

      {saved && (
        <div className="anim-rise mt-6 rounded-2xl border border-[#1e8b6a]/60 bg-[#1e8b6a]/10 px-5 py-3.5 text-[13.5px] font-bold text-[#1e8b6a]">
          {saved}
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* ===== ظاهر ===== */}
        <Reveal>
          <section className="h-full rounded-3xl border border-[var(--line)] bg-[var(--panel)] p-6">
            <h2 className="text-[16px] font-extrabold">ظاهر سایت</h2>
            <Islimi className="mt-3 h-6 w-32 opacity-70" />
            <div className="mt-5 flex gap-3">
              {(["light", "dark"] as const).map((t) => {
                const on = store.settings.theme === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setSettings({ theme: t })}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-2xl border px-4 py-4 text-[14px] font-bold transition-all duration-300 ${
                      on
                        ? "border-[#c9a227] bg-[#c9a227]/12 text-[#8a6e1c] dark:text-[#e9c766]"
                        : "border-[var(--line)] text-[var(--fg-2)] hover:border-[#c9a227]/60"
                    }`}
                  >
                    {t === "light" ? <Sun size={16} /> : <Moon size={16} />}
                    {t === "light" ? "حالت روشن" : "حالت تاریک"}
                  </button>
                );
              })}
            </div>

            <label className="mt-5 flex cursor-pointer items-center justify-between rounded-2xl border border-[var(--line)] px-4 py-3.5">
              <span className="text-[13.5px] font-bold">
                نمایش زمان تقریبی ذکرها
              </span>
              <input
                type="checkbox"
                checked={store.settings.showTimes}
                onChange={(e) => setSettings({ showTimes: e.target.checked })}
                className="h-5 w-5 accent-[#0e5c46]"
              />
            </label>
            <p className="mt-3 text-[11.5px] leading-6 text-[var(--fg-2)]">
              زمان‌ها تخمینی‌اند؛ با خاموش کردن این گزینه، زمان هر ذکر در
              کارت‌ها پنهان می‌شود.
            </p>

            {/* ساعت و منطقهٔ زمانی */}
            <div className="mt-5 border-t border-dashed border-[var(--line)] pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-[13.5px] font-extrabold">
                  <Clock size={15} className="text-[#c9a227]" />
                  ساعت و زمان تغییر روز (۰۰:۰۰)
                </span>
                <HeaderClock className="inline-flex" />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                {(
                  [
                    { id: "tehran", label: "رسمی ایران (تهران)" },
                    { id: "local", label: "ساعت محلی دستگاه" },
                  ] as const
                ).map((z) => {
                  const on = clockZone === z.id;
                  return (
                    <button
                      key={z.id}
                      type="button"
                      onClick={() => {
                        setSettings({ clockZone: z.id });
                        flash("منطقهٔ زمانی ساعت به‌روز شد");
                      }}
                      className={`rounded-xl border px-3 py-2.5 text-[12.5px] font-bold transition-all ${
                        on
                          ? "border-[#c9a227] bg-[#c9a227]/12 text-[#8a6e1c] dark:text-[#e9c766]"
                          : "border-[var(--line)] text-[var(--fg-2)] hover:border-[#c9a227]/60"
                      }`}
                    >
                      {z.label}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2.5 text-[11.5px] leading-6 text-[var(--fg-2)]">
                رأس ساعت ۱۲ شب (۰۰:۰۰:۰۰) تاریخ تمام صفحات و شمارنده‌های روزانه
                به‌صورت خودکار به روز بعد می‌روند و اطلاعات روز قبل حفظ می‌شود.
              </p>
            </div>
          </section>
        </Reveal>

        {/* ===== تاریخ شروع ماه رجب ===== */}
        <Reveal delay={0.08}>
          <section className="h-full rounded-3xl border border-[var(--line)] bg-[var(--panel)] p-6">
            <h2 className="text-[16px] font-extrabold">
              تاریخ شروع ماه رجب
            </h2>
            <Islimi className="mt-3 h-6 w-32 opacity-70" />

            <div className="mt-5 grid grid-cols-2 gap-3">
              {(["auto", "manual"] as const).map((m) => {
                const on = store.settings.rajab.mode === m;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() =>
                      setSettings({
                        rajab: { ...store.settings.rajab, mode: m },
                      })
                    }
                    className={`rounded-2xl border px-4 py-3.5 text-[13.5px] font-bold transition-all ${
                      on
                        ? "border-[#c9a227] bg-[#c9a227]/12 text-[#8a6e1c] dark:text-[#e9c766]"
                        : "border-[var(--line)] text-[var(--fg-2)] hover:border-[#c9a227]/60"
                    }`}
                  >
                    {m === "auto" ? "خودکار (رسمی ایران)" : "دستی"}
                  </button>
                );
              })}
            </div>

            {store.settings.rajab.mode === "manual" ? (
              <div className="mt-4 space-y-3">
                <div>
                  <label className="mb-1.5 block text-[12.5px] text-[var(--fg-2)]" htmlFor="rs">
                    تاریخ شروع (میلادی)
                  </label>
                  <input
                    id="rs"
                    type="date"
                    className={field}
                    value={store.settings.rajab.manualStart}
                    onChange={(e) =>
                      setSettings({
                        rajab: {
                          ...store.settings.rajab,
                          manualStart: e.target.value,
                        },
                      })
                    }
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[12.5px] text-[var(--fg-2)]" htmlFor="rl">
                    طول ماه
                  </label>
                  <select
                    id="rl"
                    className={field}
                    value={store.settings.rajab.manualLength}
                    onChange={(e) =>
                      setSettings({
                        rajab: {
                          ...store.settings.rajab,
                          manualLength: Number(e.target.value),
                        },
                      })
                    }
                  >
                    <option value={29}>۲۹ روز</option>
                    <option value={30}>۳۰ روز</option>
                  </select>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <div className="rounded-2xl bg-[#0e5c46]/[0.07] px-4 py-3.5 text-[13px] leading-7 text-[var(--fg-2)]">
                  <div>
                    امروز:{" "}
                    <b className="num text-[var(--fg)]">
                      {formatJalali(now, true)}
                    </b>{" "}
                    •{" "}
                    <b className="num text-[#8a6e1c] dark:text-[#e9c766]">
                      {formatHijri(now, hijriOffset)}
                    </b>{" "}
                    • <span className="num">{formatGregorian(now)}</span>
                  </div>
                  <div className="mt-1">
                    بازهٔ ماه رجب {fa(w.hijriYear)} (مطابق تقویم رسمی ایران /
                    Time.ir):{" "}
                    <b className="num text-[var(--fg)]">
                      {formatJalali(w.start, true)}
                    </b>{" "}
                    تا{" "}
                    <b className="num text-[var(--fg)]">
                      {formatJalali(w.end, true)}
                    </b>{" "}
                    — مجموع{" "}
                    <b className="num text-[var(--fg)]">{fa(w.totalDays)}</b>{" "}
                    روز.
                  </div>
                </div>

                <div>
                  <label
                    className="mb-1.5 block text-[12px] font-bold text-[var(--fg-2)]"
                    htmlFor="hijri-offset"
                  >
                    تنظیم اختلاف رؤیت هلال (اختیاری)
                  </label>
                  <select
                    id="hijri-offset"
                    className={field}
                    value={hijriOffset}
                    onChange={(e) => {
                      setSettings({
                        rajab: {
                          ...store.settings.rajab,
                          hijriOffset: Number(e.target.value),
                        },
                      });
                      flash("تنظیم تاریخ قمری ذخیره شد");
                    }}
                  >
                    <option value={-2}>۲ روز عقب‌تر (−۲)</option>
                    <option value={-1}>۱ روز عقب‌تر (−۱)</option>
                    <option value={0}>
                      بدون اختلاف — دقیقاً مطابق تقویم رسمی ایران (Time.ir)
                    </option>
                    <option value={1}>۱ روز جلوتر (+۱)</option>
                    <option value={2}>۲ روز جلوتر (+۲)</option>
                  </select>
                </div>
              </div>
            )}
          </section>
        </Reveal>
      </div>

      {/* ===== مدیریت ذکرها ===== */}
      <Reveal className="mt-6">
        <section className="rounded-3xl border border-[var(--line)] bg-[var(--panel)] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-extrabold">
                برنامهٔ روزانه و ذکرها
              </h2>
              <p className="mt-1.5 text-[12.5px] text-[var(--fg-2)]">
                تعداد تکرار، زمان تقریبی و متن ذکرها را تغییر دهید. پنج ذکر
                اصلی به‌صورت پیش‌فرض وجود دارند.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAdding((v) => !v)}
              className="flex items-center gap-2 rounded-full bg-[#0e5c46] px-5 py-2.5 text-[13.5px] font-bold text-[#f7f2e8] transition-colors hover:bg-[#146b51]"
            >
              <Plus size={15} /> افزودن ذکر جدید
            </button>
          </div>

          {adding && (
            <div className="anim-rise mt-5 rounded-2xl border border-[#c9a227]/50 bg-[#c9a227]/[0.07] p-5">
              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[12.5px]" htmlFor="n-name">
                    نام ذکر *
                  </label>
                  <input
                    id="n-name"
                    className={field}
                    value={newDhikr.name}
                    onChange={(e) =>
                      setNewDhikr({ ...newDhikr, name: e.target.value })
                    }
                    placeholder="مثلاً سبحان‌الله"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[12.5px]" htmlFor="n-ar">
                    متن عربی *
                  </label>
                  <input
                    id="n-ar"
                    dir="rtl"
                    lang="ar"
                    className={`${field} font-arabic`}
                    value={newDhikr.arabic}
                    onChange={(e) =>
                      setNewDhikr({ ...newDhikr, arabic: e.target.value })
                    }
                    placeholder="سُبْحَانَ اللَّهِ"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="mb-1.5 block text-[12.5px]" htmlFor="n-tr">
                    ترجمهٔ فارسی
                  </label>
                  <input
                    id="n-tr"
                    className={field}
                    value={newDhikr.translation}
                    onChange={(e) =>
                      setNewDhikr({ ...newDhikr, translation: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[12.5px]" htmlFor="n-d">
                    تعداد روزانه
                  </label>
                  <input
                    id="n-d"
                    inputMode="numeric"
                    className={`${field} num`}
                    value={newDhikr.daily}
                    onChange={(e) =>
                      setNewDhikr({ ...newDhikr, daily: e.target.value })
                    }
                    placeholder="۳۴"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[12.5px]" htmlFor="n-t">
                    تعداد کل ماه
                  </label>
                  <input
                    id="n-t"
                    inputMode="numeric"
                    className={`${field} num`}
                    value={newDhikr.totalMonth}
                    onChange={(e) =>
                      setNewDhikr({ ...newDhikr, totalMonth: e.target.value })
                    }
                    placeholder="۱۰۰۰"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[12.5px]" htmlFor="n-m">
                    زمان تقریبی روزانه (دقیقه)
                  </label>
                  <input
                    id="n-m"
                    inputMode="numeric"
                    className={`${field} num`}
                    value={newDhikr.minutes}
                    onChange={(e) =>
                      setNewDhikr({ ...newDhikr, minutes: e.target.value })
                    }
                    placeholder="۲"
                  />
                </div>
              </div>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={submitNew}
                  className="flex items-center gap-2 rounded-full bg-gradient-to-l from-[#8a6e1c] to-[#e9c766] px-5 py-2.5 text-[13.5px] font-extrabold text-[#061710]"
                >
                  <Save size={15} /> ذخیرهٔ ذکر
                </button>
                <button
                  type="button"
                  onClick={() => setAdding(false)}
                  className="rounded-full border border-[var(--line)] px-5 py-2.5 text-[13.5px]"
                >
                  انصراف
                </button>
              </div>
            </div>
          )}

          <div className="mt-6 space-y-3">
            {store.dhikrs.map((d, i) => {
              const isEditing = editing === d.id;
              return (
                <div
                  key={d.id}
                  className={`rounded-2xl border p-4 transition-all ${
                    isEditing
                      ? "border-[#c9a227] bg-[#c9a227]/[0.06]"
                      : "border-[var(--line)]"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="num grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[var(--line)] text-[12px] font-extrabold text-[#c9a227]">
                        {fa(i + 1)}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-[14.5px] font-bold">
                          {d.name}
                        </div>
                        <div className="num mt-0.5 text-[11.5px] text-[var(--fg-2)]">
                          {fa(d.daily)} در روز • {fa(d.totalMonth)} در ماه •{" "}
                          {fa(d.minutes)} دقیقه
                          {d.core && " • ذکر اصلی"}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          isEditing ? setEditing(null) : startEdit(d.id)
                        }
                        className="rounded-full border border-[var(--line)] px-4 py-2 text-[12.5px] transition-colors hover:border-[#c9a227]"
                      >
                        {isEditing ? "انصراف" : "ویرایش"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          removeDhikr(d.id);
                          flash("ذکر حذف شد");
                        }}
                        disabled={store.dhikrs.length <= 1}
                        className="grid h-9 w-9 place-items-center rounded-full border border-[var(--line)] text-[var(--fg-2)] transition-colors hover:border-[#b4443a] hover:text-[#b4443a] disabled:opacity-35"
                        aria-label="حذف ذکر"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  {isEditing && (
                    <div className="anim-rise mt-4 grid gap-3 border-t border-dashed border-[var(--line)] pt-4 md:grid-cols-2">
                      <div className="md:col-span-2">
                        <label className="mb-1.5 block text-[12.5px]" htmlFor={`e-n-${d.id}`}>
                          نام ذکر
                        </label>
                        <input
                          id={`e-n-${d.id}`}
                          className={field}
                          value={draft.name}
                          onChange={(e) =>
                            setDraft({ ...draft, name: e.target.value })
                          }
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="mb-1.5 block text-[12.5px]" htmlFor={`e-a-${d.id}`}>
                          متن عربی
                        </label>
                        <input
                          id={`e-a-${d.id}`}
                          dir="rtl"
                          lang="ar"
                          className={`${field} font-arabic`}
                          value={draft.arabic}
                          onChange={(e) =>
                            setDraft({ ...draft, arabic: e.target.value })
                          }
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="mb-1.5 block text-[12.5px]" htmlFor={`e-t-${d.id}`}>
                          ترجمهٔ فارسی
                        </label>
                        <input
                          id={`e-t-${d.id}`}
                          className={field}
                          value={draft.translation}
                          onChange={(e) =>
                            setDraft({ ...draft, translation: e.target.value })
                          }
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-[12.5px]" htmlFor={`e-d-${d.id}`}>
                          تعداد روزانه
                        </label>
                        <input
                          id={`e-d-${d.id}`}
                          inputMode="numeric"
                          className={`${field} num`}
                          value={draft.daily}
                          onChange={(e) =>
                            setDraft({ ...draft, daily: e.target.value })
                          }
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-[12.5px]" htmlFor={`e-m-${d.id}`}>
                          تعداد کل ماه
                        </label>
                        <input
                          id={`e-m-${d.id}`}
                          inputMode="numeric"
                          className={`${field} num`}
                          value={draft.totalMonth}
                          onChange={(e) =>
                            setDraft({ ...draft, totalMonth: e.target.value })
                          }
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-[12.5px]" htmlFor={`e-tm-${d.id}`}>
                          زمان تقریبی (دقیقه)
                        </label>
                        <input
                          id={`e-tm-${d.id}`}
                          inputMode="numeric"
                          className={`${field} num`}
                          value={draft.minutes}
                          onChange={(e) =>
                            setDraft({ ...draft, minutes: e.target.value })
                          }
                        />
                      </div>
                      <div className="flex items-end">
                        <button
                          type="button"
                          onClick={() => saveEdit(d.id)}
                          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0e5c46] px-4 py-2.5 text-[13.5px] font-bold text-[#f7f2e8] transition-colors hover:bg-[#146b51]"
                        >
                          <Save size={15} /> ذخیرهٔ تغییرات
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </Reveal>

      {/* ===== دانلود فایل زیپ تصاویر برنامه ===== */}
      <Reveal className="mt-6">
        <section className="relative overflow-hidden rounded-3xl border border-[#c9a227]/45 bg-[var(--panel)] p-6">
          <div className="tile-pattern pointer-events-none absolute inset-0 opacity-[0.05]" />
          <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2">
                <Images size={18} className="text-[#c9a227]" />
                <h2 className="text-[16px] font-extrabold">
                  دانلود تصاویر برنامه (فایل ZIP)
                </h2>
              </div>
              <p className="mt-2 text-[13px] leading-7 text-[var(--fg-2)]">
                تمام ۱۰ تصویر باکیفیت استفاده‌شده در «قرار عاشقی» در یک فایل زیپ
                آماده قرار گرفته است (به‌همراه فایل راهنما برای قرار دادن در
                مسیر <code dir="ltr" className="rounded bg-[var(--bg-2)] px-1.5 py-0.5 text-[11.5px]">public/images/</code>).
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] text-[var(--fg-2)]">
                {[
                  "حرم امام علی (ع) — نجف",
                  "حرم امام حسین (ع) — کربلا",
                  "حرم حضرت عباس (ع) — کربلا",
                  "حرم امام رضا (ع) — مشهد",
                  "حرم کاظمین (ع) — بغداد",
                  "حرم عسکریین (ع) — سامرا",
                  "حرم حضرت معصومه (س) — قم",
                  "مسجدالحرام — مکه",
                  "مسجدالنبی (ص) — مدینه",
                  "شبستان و کاشی‌کاری مسجد",
                ].map((label) => (
                  <span
                    key={label}
                    className="rounded-full border border-[var(--line)] bg-[var(--bg)]/70 px-2.5 py-1"
                  >
                    {label}
                  </span>
                ))}
              </div>
            </div>

            <a
              href="/api/download-images"
              download="qarar-ashghi-images.zip"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-gradient-to-l from-[#8a6e1c] via-[#c9a227] to-[#e9c766] px-6 py-3.5 text-[14px] font-extrabold text-[#061710] shadow-[0_16px_34px_-18px_rgba(201,162,39,0.95)] transition-transform hover:-translate-y-0.5"
            >
              <Download size={17} />
              دانلود فایل زیپ (۴.۴ مگابایت)
            </a>
          </div>
        </section>
      </Reveal>

      {/* ===== داده‌ها ===== */}
      <Reveal className="mt-6">
        <section className="rounded-3xl border border-[var(--line)] bg-[var(--panel)] p-6">
          <div className="flex items-center gap-2">
            <Database size={17} className="text-[#c9a227]" />
            <h2 className="text-[16px] font-extrabold">مدیریت اطلاعات ثبت‌شده</h2>
          </div>
          <p className="mt-2 text-[13px] leading-7 text-[var(--fg-2)]">
            همهٔ داده‌ها در حافظهٔ مرورگر همین دستگاه (LocalStorage) نگهداری
            می‌شوند؛ با رفرش صفحه از بین نمی‌روند و تاریخچهٔ روزهای گذشته حفظ
            می‌ماند. ساختار داده نسخه‌بندی شده و برای افزودن حساب کاربری و
            همگام‌سازی آماده است.
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-[var(--line)] px-4 py-4">
              <div className="text-[11.5px] text-[var(--fg-2)]">
                روزهای ثبت‌شده
              </div>
              <div className="num mt-1.5 text-[24px] font-extrabold">
                {fa(Object.keys(store.days).length)}
              </div>
            </div>
            <div className="rounded-2xl border border-[var(--line)] px-4 py-4">
              <div className="text-[11.5px] text-[var(--fg-2)]">
                تعداد ذکرها
              </div>
              <div className="num mt-1.5 text-[24px] font-extrabold">
                {fa(store.dhikrs.length)}
              </div>
            </div>
            <div className="rounded-2xl border border-[var(--line)] px-4 py-4">
              <div className="text-[11.5px] text-[var(--fg-2)]">
                اعمال علامت‌خورده
              </div>
              <div className="num mt-1.5 text-[24px] font-extrabold">
                {fa(Object.values(store.amal).filter(Boolean).length)}
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                if (confirmClear) {
                  clearDays();
                  setConfirmClear(false);
                  flash("تاریخچهٔ روزها پاک شد");
                } else {
                  setConfirmClear(true);
                  setConfirmReset(false);
                  window.setTimeout(() => setConfirmClear(false), 5000);
                }
              }}
              className={`flex items-center gap-2 rounded-full border px-5 py-2.5 text-[13.5px] font-bold transition-colors ${
                confirmClear
                  ? "border-[#b4443a] bg-[#b4443a]/10 text-[#b4443a]"
                  : "border-[var(--line)] hover:border-[#c9a227]"
              }`}
            >
              <Timer size={15} />
              {confirmClear ? "برای پاک‌کردن تاریخچه دوباره بزنید" : "پاک‌کردن تاریخچهٔ روزها"}
            </button>

            <button
              type="button"
              onClick={() => {
                if (confirmReset) {
                  resetAll();
                  setConfirmReset(false);
                  flash("همهٔ اطلاعات به حالت پیش‌فرض بازگشت");
                } else {
                  setConfirmReset(true);
                  setConfirmClear(false);
                  window.setTimeout(() => setConfirmReset(false), 5000);
                }
              }}
              className={`flex items-center gap-2 rounded-full border px-5 py-2.5 text-[13.5px] font-bold transition-colors ${
                confirmReset
                  ? "border-[#b4443a] bg-[#b4443a]/10 text-[#b4443a]"
                  : "border-[#b4443a]/60 text-[#b4443a]"
              }`}
            >
              <AlertTriangle size={15} />
              {confirmReset
                ? "برای بازنشانی کامل دوباره بزنید"
                : "بازنشانی کامل اطلاعات"}
            </button>

            <button
              type="button"
              onClick={() => {
                const d = DEFAULT_DHIKRS.map((x) => ({ ...x }));
                d.forEach((x) => updateDhikrSafe(x));
                flash("پنج ذکر اصلی بازنشانی شد");
              }}
              className="flex items-center gap-2 rounded-full border border-[var(--line)] px-5 py-2.5 text-[13.5px] font-bold transition-colors hover:border-[#c9a227]"
            >
              بازنشانی پنج ذکر اصلی
            </button>
          </div>
        </section>
      </Reveal>
    </div>
  );

  function updateDhikrSafe(x: (typeof DEFAULT_DHIKRS)[number]) {
    const exists = store.dhikrs.some((y) => y.id === x.id);
    if (exists) updateDhikr(x.id, x);
    else addDhikr(x);
  }
}
