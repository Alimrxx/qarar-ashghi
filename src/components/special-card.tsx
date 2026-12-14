"use client";

/* کارت اختصاصیِ «ذکرهای خاص» — شمارندهٔ کاملاً مستقل از بخش روزانهٔ ماه رجب */

import { useEffect, useRef, useState } from "react";
import {
  Check,
  Minus,
  PenLine,
  Plus,
  Quote,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { specialStats, type SpecialDhikr } from "@/lib/special";
import { addDays, fa, formatJalaliShort, fromKey, keyOf, parseDigits } from "@/lib/dates";
import { Bar } from "./ui";

type Props = {
  special: SpecialDhikr;
  index: number;
  per: Record<string, number> | undefined;
  today: string;
  onBump: (delta: number, date?: string) => void;
  onSet: (value: number, date?: string) => void;
  onResetDay: (date?: string) => void;
  onClearAll: () => void;
};

export function SpecialCard({
  special,
  index,
  per,
  today,
  onBump,
  onSet,
  onResetDay,
  onClearAll,
}: Props) {
  const st = specialStats(per, special, today);
  const [pulse, setPulse] = useState(0);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(st.todayCount));
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  const tap = (delta: number) => {
    onBump(delta);
    if (delta > 0) setPulse((n) => n + 1);
  };

  const commit = () => {
    const v = parseDigits(draft);
    if (!Number.isNaN(v)) onSet(Math.max(0, Math.round(v)));
    setEditing(false);
  };

  const baseDate = fromKey(today);
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(baseDate, i - 6);
    const k = keyOf(date);
    return { k, date, v: per?.[k] ?? 0 };
  });
  const max7 = Math.max(...last7.map((x) => x.v), special.dailyGoal, 1);

  return (
    <article
      className={`relative overflow-hidden rounded-3xl border transition-all duration-500 ${
        st.todayDone
          ? "border-[#c9a227]/70 bg-[linear-gradient(160deg,rgba(201,162,39,0.12),var(--panel)_55%)] shadow-[0_28px_60px_-40px_rgba(201,162,39,0.9)]"
          : "border-[var(--line)] bg-[var(--panel)] hover:border-[#c9a227]/45"
      }`}
      style={{ backdropFilter: "blur(16px)" }}
    >
      <span
        className={`num pointer-events-none absolute -top-3 left-4 select-none text-[5.5rem] font-extrabold leading-none tracking-tighter ${
          st.todayDone ? "text-[#c9a227]/22" : "text-[var(--fg)]/8"
        }`}
        aria-hidden="true"
      >
        {fa(String(index + 1).padStart(2, "0"))}
      </span>
      {st.todayDone && (
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-[#e9c766] to-transparent" />
      )}

      <div className="relative p-5 sm:p-6">
        {/* سربرگ */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[10.5px] font-bold tracking-[0.26em] text-[#8a6e1c] dark:text-[#e9c766]">
              ذکر خاص
            </div>
            <h3 className="mt-1.5 text-[17.5px] font-extrabold leading-snug">
              {special.title}
            </h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <span className="num rounded-full border border-[var(--line)] px-2.5 py-1 text-[11px] text-[var(--fg-2)]">
                هدف روزانه: {fa(special.dailyGoal)} مرتبه
              </span>
              <span className="num rounded-full border border-[var(--line)] px-2.5 py-1 text-[11px] text-[var(--fg-2)]">
                هدف کل: {fa(special.monthGoal)} مرتبه
              </span>
              {special.daysGoal && (
                <span className="num rounded-full border border-[#c9a227]/50 bg-[#c9a227]/10 px-2.5 py-1 text-[11px] font-bold text-[#8a6e1c] dark:text-[#e9c766]">
                  {fa(special.daysGoal)} روز
                </span>
              )}
              {special.badge && (
                <span className="rounded-full border border-[#1e8b6a]/45 bg-[#1e8b6a]/10 px-2.5 py-1 text-[11px] font-bold text-[#0e5c46] dark:text-[#6fbfa4]">
                  {special.badge}
                </span>
              )}
            </div>
          </div>
          <span
            className={`num shrink-0 rounded-full px-3 py-1 text-[11px] font-bold ${
              st.todayDone
                ? "bg-[#c9a227] text-[#061710]"
                : "border border-[var(--line)] text-[var(--fg-2)]"
            }`}
          >
            {st.todayDone
              ? st.todayCount > special.dailyGoal
                ? `تکمیل +${fa(st.todayCount - special.dailyGoal)}`
                : "هدف امروز انجام شد"
              : `${fa(Math.round(st.todayPct * 100))}٪`}
          </span>
        </div>

        {/* وعده / دستور — بالای ذکر */}
        <div className="mt-4 rounded-2xl border border-[#c9a227]/45 bg-[linear-gradient(150deg,rgba(201,162,39,0.14),rgba(201,162,39,0.04))] px-4 py-4">
          <div className="flex items-start gap-2.5">
            <Quote
              size={15}
              className="mt-1 shrink-0 text-[#8a6e1c] dark:text-[#e9c766]"
            />
            <div className="min-w-0">
              <p className="text-[13.5px] leading-8 font-medium text-[var(--fg)]">
                {special.note}
              </p>
              <p className="mt-2 border-t border-dashed border-[#c9a227]/40 pt-2 text-[11px] text-[var(--fg-2)]">
                منبع: {special.noteSource}
              </p>
            </div>
          </div>
        </div>

        {/* متن عربی */}
        <div className="mt-4 rounded-2xl border border-[#1e8b6a]/30 bg-[#0e5c46]/[0.07] px-4 py-5 dark:bg-[#6fbfa4]/[0.07]">
          <p
            dir="rtl"
            lang="ar"
            className="font-arabic text-right text-[clamp(1.2rem,2.6vw,1.65rem)] leading-[2.5] text-[var(--fg)]"
          >
            {special.arabic}
          </p>
          {special.translation && (
            <p className="mt-4 border-t border-dashed border-[#1e8b6a]/35 pt-3.5 text-[13.5px] leading-8 text-[var(--fg-2)]">
              {special.translation}
            </p>
          )}
          {special.source && (
            <p className="mt-3 text-[11.5px] font-bold text-[#8a6e1c] dark:text-[#e9c766]">
              {special.source}
            </p>
          )}
        </div>

        {/* پیشرفت */}
        <div className="mt-5 space-y-3.5">
          <div>
            <div className="mb-1.5 flex items-center justify-between text-[11.5px]">
              <span className="text-[var(--fg-2)]">پیشرفت امروز</span>
              <span className="num font-bold">
                {fa(st.todayCount)} / {fa(special.dailyGoal)} •{" "}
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
                پیشرفت هدف کل ({fa(special.monthGoal)} مرتبه)
              </span>
              <span className="num font-bold">
                {fa(st.totalCount)} • {fa(Math.round(st.totalPct * 100))}٪
              </span>
            </div>
            <Bar value={st.totalPct} tone="tile" height={9} />
            <div className="num mt-1.5 text-[11px] text-[var(--fg-2)]">
              باقی‌مانده تا هدف کل: {fa(st.totalRemaining)} مرتبه
            </div>
          </div>
          {special.daysGoal && (
            <div>
              <div className="mb-1.5 flex items-center justify-between text-[11.5px]">
                <span className="text-[var(--fg-2)]">روزهای انجام‌شده</span>
                <span className="num font-bold">
                  {fa(st.activeDays)} / {fa(special.daysGoal)} •{" "}
                  {fa(Math.round(st.daysPct * 100))}٪
                </span>
              </div>
              <Bar
                value={st.daysPct}
                tone={st.daysDone ? "gold" : "jade"}
                height={9}
              />
              <div className="num mt-1.5 text-[11px] text-[var(--fg-2)]">
                روزهایی که هدف روزانه کامل شد: {fa(st.goalDays)} روز
              </div>
            </div>
          )}
        </div>

        {/* ذکرشمار */}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <div className="relative flex items-center gap-2">
            <span
              key={pulse}
              className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#e9c766]"
              style={{ animation: pulse ? "ringPulse .7s ease-out" : "none" }}
            />
            <button
              type="button"
              onClick={() => tap(1)}
              className="relative flex min-w-[168px] items-center justify-center gap-2 rounded-full bg-gradient-to-l from-[#8a6e1c] via-[#c9a227] to-[#e9c766] px-6 py-3.5 text-[15px] font-extrabold text-[#061710] shadow-[0_16px_34px_-18px_rgba(201,162,39,0.95)] transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.97]"
            >
              <Plus size={18} strokeWidth={3} />
              <span className="num">افزودن یک مرتبه</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => tap(-1)}
            disabled={st.todayCount === 0}
            aria-label="کاهش شمارنده"
            className="grid h-12 w-12 place-items-center rounded-full border border-[var(--line)] text-[var(--fg-2)] transition-all hover:border-[#c9a227] hover:text-[var(--fg)] disabled:opacity-35"
          >
            <Minus size={17} />
          </button>

          <div className="num flex min-w-[92px] flex-col items-center rounded-2xl border border-[var(--line)] bg-[var(--bg)]/60 px-3 py-1.5">
            <span className="text-[26px] font-extrabold leading-none">
              {fa(st.todayCount)}
            </span>
            <span className="mt-0.5 text-[10px] text-[var(--fg-2)]">
              امروز
            </span>
          </div>

          <div className="num flex min-w-[92px] flex-col items-center rounded-2xl border border-[var(--line)] bg-[var(--bg)]/60 px-3 py-1.5">
            <span className="text-[26px] font-extrabold leading-none text-[#1e8b6a]">
              {fa(st.todayRemaining)}
            </span>
            <span className="mt-0.5 text-[10px] text-[var(--fg-2)]">
              باقی‌مانده
            </span>
          </div>
        </div>

        {/* تاریخچهٔ هفت روز اخیر */}
        <div className="mt-5 rounded-2xl border border-[var(--line)] bg-[var(--bg)]/50 px-4 py-3.5">
          <div className="flex items-baseline justify-between">
            <span className="text-[11.5px] font-bold text-[var(--fg-2)]">
              هفت روز اخیر
            </span>
            <span className="num text-[11px] text-[var(--fg-2)]">
              مجموع: {fa(last7.reduce((a, x) => a + x.v, 0))} مرتبه
            </span>
          </div>
          <div className="mt-3 flex h-16 items-end gap-1.5">
            {last7.map((d) => (
              <div key={d.k} className="flex flex-1 flex-col items-center gap-1">
                <span className="num text-[9.5px] text-[var(--fg-2)]">
                  {d.v > 0 ? fa(d.v) : ""}
                </span>
                <span className="flex h-10 w-full items-end">
                  <span
                    className={`w-full rounded-t transition-all duration-500 ${
                      d.v >= special.dailyGoal && d.v > 0
                        ? "bg-gradient-to-t from-[#073b2c] to-[#1e8b6a]"
                        : d.v > 0
                          ? "bg-gradient-to-t from-[#8a6e1c] to-[#e9c766]"
                          : "bg-[var(--line)]"
                    }`}
                    style={{
                      height: `${Math.max((d.v / max7) * 100, d.v > 0 ? 12 : 4)}%`,
                    }}
                  />
                </span>
                <span
                  className="num text-[9px] text-[var(--fg-2)]"
                  suppressHydrationWarning
                >
                  {fa(formatJalaliShort(d.date).split(" ")[0])}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* اقدامات */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-dashed border-[var(--line)] pt-4">
          <button
            type="button"
            onClick={() => {
              setDraft(String(st.todayCount));
              setEditing((v) => !v);
            }}
            className="flex items-center gap-1.5 rounded-full border border-[var(--line)] px-3 py-1.5 text-[12px] text-[var(--fg-2)] transition-colors hover:border-[#c9a227] hover:text-[var(--fg)]"
          >
            <PenLine size={13} /> ثبت دستی تعداد امروز
          </button>

          <button
            type="button"
            onClick={() => {
              if (confirmReset) {
                onResetDay();
                setConfirmReset(false);
              } else {
                setConfirmReset(true);
                setConfirmClear(false);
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
            {confirmReset ? "دوباره بزنید تا صفر شود" : "بازنشانی امروز"}
          </button>

          {!special.core && (
            <button
              type="button"
              onClick={() => {
                if (confirmClear) {
                  onClearAll();
                  setConfirmClear(false);
                } else {
                  setConfirmClear(true);
                  setConfirmReset(false);
                  window.setTimeout(() => setConfirmClear(false), 4000);
                }
              }}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] transition-colors ${
                confirmClear
                  ? "border-[#b4443a] bg-[#b4443a]/10 text-[#b4443a]"
                  : "border-[var(--line)] text-[var(--fg-2)] hover:border-[#b4443a]/60 hover:text-[#b4443a]"
              }`}
            >
              <Trash2 size={13} />
              {confirmClear ? "دوباره بزنید تا حذف شود" : "حذف این ذکر"}
            </button>
          )}

          {st.todayDone && (
            <span className="flex items-center gap-1.5 rounded-full bg-[#1e8b6a]/12 px-3 py-1.5 text-[12px] font-bold text-[#1e8b6a]">
              <Check size={13} strokeWidth={3} /> امروز کامل شد — شمارش ادامه
              دارد
            </span>
          )}
        </div>

        {editing && (
          <div className="anim-rise mt-3 flex flex-wrap items-center gap-2 rounded-2xl border border-[#c9a227]/45 bg-[#c9a227]/8 p-3">
            <label
              className="text-[12.5px] text-[var(--fg-2)]"
              htmlFor={`sp-${special.id}`}
            >
              تعداد امروز را وارد کنید:
            </label>
            <input
              id={`sp-${special.id}`}
              ref={inputRef}
              inputMode="numeric"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") commit();
                if (e.key === "Escape") setEditing(false);
              }}
              className="num w-28 rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3 py-1.5 text-center text-[15px] font-bold outline-none focus:border-[#c9a227]"
            />
            <button
              type="button"
              onClick={commit}
              className="rounded-lg bg-[#0e5c46] px-4 py-1.5 text-[13px] font-bold text-[#f7f2e8] transition-colors hover:bg-[#146b51]"
            >
              ثبت
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-lg px-3 py-1.5 text-[13px] text-[var(--fg-2)]"
            >
              انصراف
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
