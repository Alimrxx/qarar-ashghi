"use client";

/* کارت اختصاصیِ «ذکرهای دلخواه» — شمارنده، پیگیری روزهای دوره و ویرایش درجا */

import { useEffect, useRef, useState } from "react";
import {
  Check,
  CheckCheck,
  Flame,
  Minus,
  PenLine,
  Plus,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";
import {
  CUSTOM_CATEGORIES,
  QUICK_DAILY_COUNTS,
  QUICK_DAYS_COUNTS,
  customDhikrStats,
  type CustomDhikr,
  type CustomDhikrCategory,
} from "@/lib/custom-dhikr";
import {
  addDays,
  fa,
  formatJalaliShort,
  fromKey,
  keyOf,
  parseDigits,
} from "@/lib/dates";
import { Bar } from "./ui";

type Props = {
  item: CustomDhikr;
  index: number;
  per: Record<string, number> | undefined;
  today: string;
  onBump: (delta: number) => void;
  onSet: (value: number) => void;
  onResetDay: () => void;
  onUpdate: (patch: Partial<CustomDhikr>) => void;
  onRemove: () => void;
};

export function CustomDhikrCard({
  item,
  index,
  per,
  today,
  onBump,
  onSet,
  onResetDay,
  onUpdate,
  onRemove,
}: Props) {
  const st = customDhikrStats(per, item, today);
  const [pulse, setPulse] = useState(0);
  const [manualOpen, setManualOpen] = useState(false);
  const [manualDraft, setManualDraft] = useState(String(st.todayCount));
  const [editOpen, setEditOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const manualRef = useRef<HTMLInputElement>(null);

  const [editDraft, setEditDraft] = useState({
    title: item.title,
    arabic: item.arabic,
    translation: item.translation ?? "",
    intention: item.intention ?? "",
    category: item.category,
    dailyGoal: String(item.dailyGoal),
    daysGoal: String(item.daysGoal),
  });

  useEffect(() => {
    if (manualOpen) manualRef.current?.focus();
  }, [manualOpen]);

  const openEdit = () => {
    setEditDraft({
      title: item.title,
      arabic: item.arabic,
      translation: item.translation ?? "",
      intention: item.intention ?? "",
      category: item.category,
      dailyGoal: String(item.dailyGoal),
      daysGoal: String(item.daysGoal),
    });
    setEditOpen((v) => !v);
    setManualOpen(false);
  };

  const saveEdit = () => {
    const title = editDraft.title.trim();
    const arabic = editDraft.arabic.trim();
    if (!title || !arabic) return;
    const daily = Math.max(1, parseDigits(editDraft.dailyGoal) || item.dailyGoal);
    const days = Math.max(1, parseDigits(editDraft.daysGoal) || item.daysGoal);
    onUpdate({
      title,
      arabic,
      translation: editDraft.translation.trim() || undefined,
      intention: editDraft.intention.trim() || undefined,
      category: editDraft.category,
      dailyGoal: daily,
      daysGoal: days,
      totalGoal: daily * days,
    });
    setEditOpen(false);
  };

  const tap = (delta: number) => {
    onBump(delta);
    if (delta > 0) setPulse((n) => n + 1);
  };

  const commitManual = () => {
    const v = parseDigits(manualDraft);
    if (!Number.isNaN(v)) onSet(Math.max(0, Math.round(v)));
    setManualOpen(false);
  };

  const baseDate = fromKey(today);
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(baseDate, i - 6);
    const k = keyOf(date);
    return { k, date, v: per?.[k] ?? 0 };
  });
  const max7 = Math.max(...last7.map((x) => x.v), item.dailyGoal, 1);

  const showBeads = item.daysGoal > 1 && item.daysGoal <= 60;
  const field =
    "w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-[13.5px] outline-none transition-colors focus:border-[#c9a227]";

  return (
    <article
      className={`relative flex h-full flex-col overflow-hidden rounded-3xl border transition-all duration-500 ${
        st.allDaysDone
          ? "border-[#1e8b6a]/80 bg-[linear-gradient(160deg,rgba(30,139,106,0.14),var(--panel-solid)_60%)] shadow-[0_26px_60px_-40px_rgba(30,139,106,0.85)]"
          : st.todayDone
            ? "border-[#c9a227]/75 bg-[linear-gradient(160deg,rgba(201,162,39,0.12),var(--panel-solid)_55%)] shadow-[0_26px_60px_-40px_rgba(201,162,39,0.85)]"
            : "border-[var(--line)] bg-[var(--panel-solid)] hover:border-[#c9a227]/45"
      }`}
    >
      <span
        className={`num pointer-events-none absolute -top-3 left-4 select-none text-[5rem] font-extrabold leading-none tracking-tighter ${
          st.todayDone ? "text-[#c9a227]/20" : "text-[var(--fg)]/[0.06]"
        }`}
        aria-hidden="true"
      >
        {fa(String(index + 1).padStart(2, "0"))}
      </span>

      {(st.todayDone || st.allDaysDone) && (
        <div
          className={`absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent ${
            st.allDaysDone ? "via-[#1e8b6a]" : "via-[#e9c766]"
          } to-transparent`}
        />
      )}

      <div className="relative flex flex-1 flex-col p-5 sm:p-6">
        {/* سربرگ */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-[#c9a227]/45 bg-[#c9a227]/10 px-2.5 py-0.5 text-[10.5px] font-bold text-[#8a6e1c] dark:text-[#e9c766]">
                {item.category}
              </span>
              {st.streak > 0 && (
                <span className="num inline-flex items-center gap-1 rounded-full bg-[#1e8b6a]/12 px-2.5 py-0.5 text-[10.5px] font-bold text-[#1e8b6a] dark:text-[#6fbfa4]">
                  <Flame size={11} /> {fa(st.streak)} روز پیاپی
                </span>
              )}
            </div>
            <h3 className="mt-2 text-[17.5px] font-extrabold leading-snug">
              {item.title}
            </h3>
            <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] text-[var(--fg-2)]">
              <span className="num rounded-full border border-[var(--line)] px-2.5 py-0.5">
                روزانه: {fa(item.dailyGoal)} مرتبه
              </span>
              <span className="num rounded-full border border-[var(--line)] px-2.5 py-0.5">
                مدت: {fa(item.daysGoal)} روز
              </span>
              <span className="num rounded-full border border-[var(--line)] px-2.5 py-0.5">
                کل دوره: {fa(st.totalGoal)} مرتبه
              </span>
            </div>
          </div>

          <span
            className={`num shrink-0 rounded-full px-3 py-1 text-[11px] font-bold ${
              st.allDaysDone
                ? "bg-[#1e8b6a] text-[#f7f2e8]"
                : st.todayDone
                  ? "bg-[#c9a227] text-[#061710]"
                  : "border border-[var(--line)] text-[var(--fg-2)]"
            }`}
          >
            {st.allDaysDone
              ? "دوره کامل شد"
              : st.todayDone
                ? st.todayCount > item.dailyGoal
                  ? `امروز +${fa(st.todayCount - item.dailyGoal)}`
                  : "امروز تکمیل شد"
                : `${fa(Math.round(st.todayPct * 100))}٪`}
          </span>
        </div>

        {/* نیت / یادداشت */}
        {item.intention && (
          <div className="mt-3.5 rounded-2xl border border-[#c9a227]/35 bg-[#c9a227]/[0.07] px-3.5 py-2.5 text-[12.5px] leading-6 text-[var(--fg-2)]">
            <span className="font-bold text-[#8a6e1c] dark:text-[#e9c766]">
              نیت / یادداشت:{" "}
            </span>
            {item.intention}
          </div>
        )}

        {/* متن ذکر */}
        <div className="mt-4 rounded-2xl border border-[#1e8b6a]/28 bg-[#0e5c46]/[0.06] px-4 py-4 dark:bg-[#6fbfa4]/[0.06]">
          <p
            dir="rtl"
            lang="ar"
            className="font-arabic text-right text-[clamp(1.15rem,2.4vw,1.55rem)] leading-[2.35] text-[var(--fg)]"
          >
            {item.arabic}
          </p>
          {item.translation && (
            <p className="mt-3 border-t border-dashed border-[#1e8b6a]/30 pt-3 text-[13px] leading-7 text-[var(--fg-2)]">
              {item.translation}
            </p>
          )}
          {item.source && (
            <p className="mt-2 text-[11px] font-bold text-[#8a6e1c] dark:text-[#e9c766]">
              {item.source}
            </p>
          )}
        </div>

        {/* نوارهای پیشرفت */}
        <div className="mt-4 space-y-3">
          <div>
            <div className="mb-1.5 flex items-center justify-between text-[11.5px]">
              <span className="text-[var(--fg-2)]">پیشرفت امروز</span>
              <span className="num font-bold">
                {fa(st.todayCount)} / {fa(item.dailyGoal)} •{" "}
                {fa(Math.round(st.todayPct * 100))}٪
              </span>
            </div>
            <Bar
              value={st.todayPct}
              tone={st.todayDone ? "gold" : "jade"}
              height={9}
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-[11.5px]">
              <span className="text-[var(--fg-2)]">
                روزهای کامل‌شدهٔ دوره
              </span>
              <span className="num font-bold">
                {fa(st.completedDays)} از {fa(item.daysGoal)} روز •{" "}
                {fa(Math.round(st.daysPct * 100))}٪
              </span>
            </div>
            <Bar
              value={st.daysPct}
              tone={st.allDaysDone ? "gold" : "jade"}
              height={8}
            />
            {showBeads && (
              <div
                className="mt-2.5 flex flex-wrap gap-1"
                aria-label={`پیشرفت روزها: ${st.completedDays} از ${item.daysGoal}`}
              >
                {Array.from({ length: item.daysGoal }, (_, i) => {
                  const filled = i < st.completedDays;
                  const inProgress =
                    !filled &&
                    i === st.completedDays &&
                    st.todayCount > 0 &&
                    !st.todayDone;
                  return (
                    <span
                      key={i}
                      title={`روز ${fa(i + 1)}`}
                      className={`h-2.5 w-2.5 rounded-full transition-colors ${
                        filled
                          ? "bg-[#1e8b6a] shadow-[0_0_6px_rgba(30,139,106,0.5)]"
                          : inProgress
                            ? "bg-[#c9a227]"
                            : "bg-[var(--line)]"
                      }`}
                    />
                  );
                })}
              </div>
            )}
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-[11.5px]">
              <span className="text-[var(--fg-2)]">مجموع کل دوره</span>
              <span className="num font-bold">
                {fa(st.totalCount)} / {fa(st.totalGoal)} •{" "}
                {fa(Math.round(st.totalPct * 100))}٪
              </span>
            </div>
            <Bar value={st.totalPct} tone="tile" height={7} />
          </div>
        </div>

        {/* ذکرشمار */}
        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <span
              key={pulse}
              className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#e9c766]"
              style={{ animation: pulse ? "ringPulse .7s ease-out" : "none" }}
            />
            <button
              type="button"
              onClick={() => tap(1)}
              className="relative flex min-w-[152px] items-center justify-center gap-2 rounded-full bg-gradient-to-l from-[#8a6e1c] via-[#c9a227] to-[#e9c766] px-5 py-3 text-[14.5px] font-extrabold text-[#061710] shadow-[0_14px_30px_-16px_rgba(201,162,39,0.95)] transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.97]"
            >
              <Plus size={17} strokeWidth={3} />
              <span>افزودن ۱ مرتبه</span>
            </button>
          </div>

          {item.dailyGoal >= 10 && (
            <button
              type="button"
              onClick={() => tap(10)}
              className="num h-11 rounded-full border border-[#c9a227]/50 bg-[#c9a227]/10 px-3.5 text-[13px] font-extrabold text-[#8a6e1c] transition-all hover:bg-[#c9a227]/20 active:scale-95 dark:text-[#e9c766]"
              title="افزودن ۱۰ مرتبه"
            >
              +۱۰
            </button>
          )}

          <button
            type="button"
            onClick={() => tap(-1)}
            disabled={st.todayCount === 0}
            aria-label="کاهش شمارنده"
            className="grid h-11 w-11 place-items-center rounded-full border border-[var(--line)] text-[var(--fg-2)] transition-all hover:border-[#c9a227] hover:text-[var(--fg)] disabled:opacity-35"
          >
            <Minus size={16} />
          </button>

          <div className="num flex min-w-[78px] flex-col items-center rounded-2xl border border-[var(--line)] bg-[var(--bg)]/65 px-2.5 py-1.5">
            <span className="text-[22px] font-extrabold leading-none">
              {fa(st.todayCount)}
            </span>
            <span className="mt-0.5 text-[10px] text-[var(--fg-2)]">امروز</span>
          </div>

          <div className="num flex min-w-[78px] flex-col items-center rounded-2xl border border-[var(--line)] bg-[var(--bg)]/65 px-2.5 py-1.5">
            <span className="text-[22px] font-extrabold leading-none text-[#1e8b6a]">
              {fa(st.todayRemaining)}
            </span>
            <span className="mt-0.5 text-[10px] text-[var(--fg-2)]">
              باقی‌مانده
            </span>
          </div>
        </div>

        {/* هفت روز اخیر */}
        <div className="mt-4 rounded-2xl border border-[var(--line)] bg-[var(--bg)]/50 px-3.5 py-3">
          <div className="flex items-baseline justify-between text-[11px] text-[var(--fg-2)]">
            <span className="font-bold">هفت روز اخیر</span>
            <span className="num">
              مجموع: {fa(last7.reduce((a, x) => a + x.v, 0))} مرتبه
            </span>
          </div>
          <div className="mt-2.5 flex h-14 items-end gap-1.5">
            {last7.map((d) => (
              <div key={d.k} className="flex flex-1 flex-col items-center gap-1">
                <span className="num h-3 text-[9px] text-[var(--fg-2)]">
                  {d.v > 0 ? fa(d.v) : ""}
                </span>
                <span className="flex h-8 w-full items-end">
                  <span
                    className={`w-full rounded-t transition-all duration-500 ${
                      d.v >= item.dailyGoal && d.v > 0
                        ? "bg-gradient-to-t from-[#073b2c] to-[#1e8b6a]"
                        : d.v > 0
                          ? "bg-gradient-to-t from-[#8a6e1c] to-[#e9c766]"
                          : "bg-[var(--line)]"
                    }`}
                    style={{
                      height: `${Math.max((d.v / max7) * 100, d.v > 0 ? 14 : 6)}%`,
                    }}
                  />
                </span>
                <span
                  className="num text-[9px] text-[var(--fg-2)]"
                  suppressHydrationWarning
                >
                  {formatJalaliShort(d.date).split(" ")[0]}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* اقدامات پایین کارت */}
        <div className="mt-auto pt-4">
          <div className="flex flex-wrap items-center gap-2 border-t border-dashed border-[var(--line)] pt-4">
          {!st.todayDone ? (
            <button
              type="button"
              onClick={() => onSet(item.dailyGoal)}
              className="flex items-center gap-1.5 rounded-full border border-[#1e8b6a]/50 bg-[#1e8b6a]/10 px-3 py-1.5 text-[12px] font-bold text-[#0e5c46] transition-colors hover:bg-[#1e8b6a]/20 dark:text-[#6fbfa4]"
            >
              <CheckCheck size={13} /> تکمیل امروز
            </button>
          ) : (
            <span className="flex items-center gap-1 rounded-full bg-[#1e8b6a]/12 px-3 py-1.5 text-[11.5px] font-bold text-[#1e8b6a]">
              <Check size={13} strokeWidth={3} /> انجام شد
            </span>
          )}

          <button
            type="button"
            onClick={() => {
              setManualDraft(String(st.todayCount));
              setManualOpen((v) => !v);
              setEditOpen(false);
            }}
            className="flex items-center gap-1.5 rounded-full border border-[var(--line)] px-3 py-1.5 text-[12px] text-[var(--fg-2)] transition-colors hover:border-[#c9a227] hover:text-[var(--fg)]"
          >
            <PenLine size={13} /> ثبت دستی
          </button>

          <button
            type="button"
            onClick={openEdit}
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] transition-colors ${
              editOpen
                ? "border-[#c9a227] bg-[#c9a227]/12 text-[#8a6e1c] dark:text-[#e9c766]"
                : "border-[var(--line)] text-[var(--fg-2)] hover:border-[#c9a227] hover:text-[var(--fg)]"
            }`}
          >
            <SlidersHorizontal size={13} /> ویرایش
          </button>

          <button
            type="button"
            onClick={() => {
              if (confirmReset) {
                onResetDay();
                setConfirmReset(false);
              } else {
                setConfirmReset(true);
                setConfirmDelete(false);
                window.setTimeout(() => setConfirmReset(false), 4000);
              }
            }}
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] transition-colors ${
              confirmReset
                ? "border-[#b4443a] bg-[#b4443a]/10 text-[#b4443a]"
                : "border-[var(--line)] text-[var(--fg-2)] hover:border-[#b4443a]/60 hover:text-[#b4443a]"
            }`}
          >
            <RotateCcw size={13} />
            {confirmReset ? "دوباره بزنید" : "صفر کردن امروز"}
          </button>

          <button
            type="button"
            onClick={() => {
              if (confirmDelete) {
                onRemove();
                setConfirmDelete(false);
              } else {
                setConfirmDelete(true);
                setConfirmReset(false);
                window.setTimeout(() => setConfirmDelete(false), 4000);
              }
            }}
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] transition-colors ${
              confirmDelete
                ? "border-[#b4443a] bg-[#b4443a] text-white"
                : "border-[var(--line)] text-[var(--fg-2)] hover:border-[#b4443a]/60 hover:text-[#b4443a]"
            }`}
          >
            <Trash2 size={13} />
            {confirmDelete ? "تأیید حذف" : "حذف"}
          </button>
          </div>
        </div>

        {/* ثبت دستی */}
        {manualOpen && (
          <div className="anim-rise mt-3 flex flex-wrap items-center gap-2 rounded-2xl border border-[#c9a227]/45 bg-[#c9a227]/8 p-3">
            <label
              htmlFor={`cd-m-${item.id}`}
              className="text-[12.5px] text-[var(--fg-2)]"
            >
              تعداد انجام‌شدهٔ امروز:
            </label>
            <input
              id={`cd-m-${item.id}`}
              ref={manualRef}
              inputMode="numeric"
              value={manualDraft}
              onChange={(e) => setManualDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitManual();
                if (e.key === "Escape") setManualOpen(false);
              }}
              className="num w-28 rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3 py-1.5 text-center text-[14.5px] font-bold outline-none focus:border-[#c9a227]"
            />
            <button
              type="button"
              onClick={commitManual}
              className="rounded-lg bg-[#0e5c46] px-4 py-1.5 text-[13px] font-bold text-[#f7f2e8] hover:bg-[#146b51]"
            >
              ثبت
            </button>
            <button
              type="button"
              onClick={() => setManualOpen(false)}
              className="rounded-lg px-2.5 py-1.5 text-[12.5px] text-[var(--fg-2)]"
            >
              انصراف
            </button>
          </div>
        )}

        {/* ویرایش درجا */}
        {editOpen && (
          <div className="anim-rise mt-3 space-y-3 rounded-2xl border border-[#c9a227]/50 bg-[#c9a227]/[0.07] p-4">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-extrabold">
                ویرایش ذکر، تعداد و روزها
              </span>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                aria-label="بستن ویرایش"
                className="text-[var(--fg-2)] hover:text-[var(--fg)]"
              >
                <X size={15} />
              </button>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11.5px]" htmlFor={`cd-t-${item.id}`}>
                  عنوان ذکر *
                </label>
                <input
                  id={`cd-t-${item.id}`}
                  className={field}
                  value={editDraft.title}
                  onChange={(e) =>
                    setEditDraft({ ...editDraft, title: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-[11.5px]" htmlFor={`cd-c-${item.id}`}>
                  دسته‌بندی
                </label>
                <select
                  id={`cd-c-${item.id}`}
                  className={field}
                  value={editDraft.category}
                  onChange={(e) =>
                    setEditDraft({
                      ...editDraft,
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
              <div className="sm:col-span-2">
                <label className="mb-1 block text-[11.5px]" htmlFor={`cd-a-${item.id}`}>
                  متن ذکر *
                </label>
                <textarea
                  id={`cd-a-${item.id}`}
                  rows={2}
                  dir="rtl"
                  className={`${field} font-arabic`}
                  value={editDraft.arabic}
                  onChange={(e) =>
                    setEditDraft({ ...editDraft, arabic: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-[11.5px]" htmlFor={`cd-d-${item.id}`}>
                  تعداد روزانه
                </label>
                <input
                  id={`cd-d-${item.id}`}
                  inputMode="numeric"
                  className={`${field} num`}
                  value={editDraft.dailyGoal}
                  onChange={(e) =>
                    setEditDraft({ ...editDraft, dailyGoal: e.target.value })
                  }
                />
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {QUICK_DAILY_COUNTS.slice(0, 6).map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() =>
                        setEditDraft({ ...editDraft, dailyGoal: String(n) })
                      }
                      className="num rounded-full border border-[var(--line)] bg-[var(--bg)] px-2 py-0.5 text-[10.5px] hover:border-[#c9a227]"
                    >
                      {fa(n)}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="mb-1 block text-[11.5px]" htmlFor={`cd-y-${item.id}`}>
                  تعداد روزها
                </label>
                <input
                  id={`cd-y-${item.id}`}
                  inputMode="numeric"
                  className={`${field} num`}
                  value={editDraft.daysGoal}
                  onChange={(e) =>
                    setEditDraft({ ...editDraft, daysGoal: e.target.value })
                  }
                />
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {QUICK_DAYS_COUNTS.map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() =>
                        setEditDraft({ ...editDraft, daysGoal: String(n) })
                      }
                      className="num rounded-full border border-[var(--line)] bg-[var(--bg)] px-2 py-0.5 text-[10.5px] hover:border-[#c9a227]"
                    >
                      {fa(n)} روز
                    </button>
                  ))}
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-[11.5px]" htmlFor={`cd-tr-${item.id}`}>
                  ترجمه (اختیاری)
                </label>
                <input
                  id={`cd-tr-${item.id}`}
                  className={field}
                  value={editDraft.translation}
                  onChange={(e) =>
                    setEditDraft({ ...editDraft, translation: e.target.value })
                  }
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-[11.5px]" htmlFor={`cd-in-${item.id}`}>
                  نیت یا یادداشت (اختیاری)
                </label>
                <input
                  id={`cd-in-${item.id}`}
                  className={field}
                  value={editDraft.intention}
                  onChange={(e) =>
                    setEditDraft({ ...editDraft, intention: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={saveEdit}
                disabled={!editDraft.title.trim() || !editDraft.arabic.trim()}
                className="flex items-center gap-1.5 rounded-full bg-[#0e5c46] px-4 py-2 text-[13px] font-bold text-[#f7f2e8] hover:bg-[#146b51] disabled:opacity-40"
              >
                <Save size={14} /> ذخیرهٔ تغییرات
              </button>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="rounded-full border border-[var(--line)] px-4 py-2 text-[13px]"
              >
                انصراف
              </button>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
