"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Minus, Plus, RotateCcw, PenLine } from "lucide-react";
import { dhikrProgress, type Dhikr } from "@/lib/store";
import { fa } from "@/lib/dates";
import { Bar } from "./ui";

type Props = {
  dhikr: Dhikr;
  index: number;
  count: number;
  showTime: boolean;
  onBump: (delta: number) => void;
  onSet: (v: number) => void;
  onReset: () => void;
};

export function DhikrCard({
  dhikr,
  index,
  count,
  showTime,
  onBump,
  onSet,
  onReset,
}: Props) {
  const p = dhikrProgress(dhikr, { [dhikr.id]: count });
  const [pulse, setPulse] = useState(0);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(count));
  const [confirming, setConfirming] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  const tap = (delta: number) => {
    onBump(delta);
    if (delta > 0) setPulse((n) => n + 1);
  };

  const commitManual = () => {
    const v = Number(draft.replace(/[^\d]/g, ""));
    if (!Number.isNaN(v)) onSet(Math.max(0, Math.round(v)));
    setEditing(false);
  };

  const pct = dhikr.daily > 0 ? Math.min(count / dhikr.daily, 1) : 0;
  const over = count > dhikr.daily;

  return (
    <article
      className={`group relative overflow-hidden rounded-3xl border transition-all duration-500 ${
        p.complete
          ? "border-[#c9a227]/70 bg-[linear-gradient(160deg,rgba(201,162,39,0.10),var(--panel)_55%)] shadow-[0_28px_60px_-40px_rgba(201,162,39,0.8)]"
          : "border-[var(--line)] bg-[var(--panel)] hover:border-[#c9a227]/45"
      }`}
      style={{ backdropFilter: "blur(16px)" }}
    >
      {/* شمارهٔ حکاکی‌شده در لبه */}
      <span
        className={`num pointer-events-none absolute -top-3 left-4 select-none text-[5.5rem] font-extrabold leading-none tracking-tighter ${
          p.complete ? "text-[#c9a227]/22" : "text-[var(--fg)]/8"
        }`}
        aria-hidden="true"
      >
        {fa(String(index + 1).padStart(2, "0"))}
      </span>

      {p.complete && (
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-[#e9c766] to-transparent" />
      )}

      <div className="relative p-5 sm:p-6">
        {/* سربرگ */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-[17px] font-extrabold leading-snug">
              {dhikr.name}
            </h3>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-[var(--fg-2)]">
              <span className="num">
                هدف روزانه: {fa(dhikr.daily)} مرتبه
              </span>
              <span className="opacity-40">•</span>
              <span className="num">کل ماه: {fa(dhikr.totalMonth)} مرتبه</span>
              {showTime && (
                <>
                  <span className="opacity-40">•</span>
                  <span className="num">
                    زمان تقریبی: {fa(dhikr.minutes)} دقیقه
                  </span>
                </>
              )}
            </div>
          </div>
          <span
            className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold ${
              p.complete
                ? "bg-[#c9a227] text-[#061710]"
                : "border border-[var(--line)] text-[var(--fg-2)]"
            }`}
          >
            {p.complete
              ? over
                ? `تکمیل +${fa(p.extra)}`
                : "تکمیل شد"
              : `${fa(Math.round(pct * 100))}٪`}
          </span>
        </div>

        {/* متن عربی */}
        <div className="mt-4 rounded-2xl border border-[#c9a227]/25 bg-[#0e5c46]/[0.055] px-4 py-4 dark:bg-[#6fbfa4]/[0.06]">
          <p
            dir="rtl"
            lang="ar"
            className="font-arabic text-right text-[clamp(1.05rem,2.2vw,1.4rem)] leading-[2.4] text-[var(--fg)]"
          >
            {dhikr.arabic}
          </p>
          {dhikr.translation && (
            <p className="mt-3 border-t border-dashed border-[#c9a227]/30 pt-3 text-[13px] leading-7 text-[var(--fg-2)]">
              {dhikr.translation}
            </p>
          )}
        </div>

        {/* پیشرفت */}
        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between text-[11.5px]">
            <span className="text-[var(--fg-2)]">پیشرفت روزانه</span>
            <span className="num font-bold">
              {fa(count)} / {fa(dhikr.daily)}
            </span>
          </div>
          <Bar value={pct} tone={p.complete ? "gold" : "jade"} height={9} />
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11.5px] text-[var(--fg-2)]">
            <span className="num">
              باقی‌مانده:{" "}
              <b className={p.remaining === 0 ? "text-[#1e8b6a]" : ""}>
                {fa(p.remaining)}
              </b>{" "}
              مرتبه
            </span>
            <span className="num">
              درصد تکمیل: <b className="text-[var(--fg)]">{fa(Math.round(pct * 100))}٪</b>
            </span>
            {p.extra > 0 && (
              <span className="num text-[#8a6e1c] dark:text-[#e9c766]">
                فراتر از هدف: {fa(p.extra)} مرتبه
              </span>
            )}
          </div>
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
            disabled={count === 0}
            aria-label="کاهش شمارنده"
            className="grid h-12 w-12 place-items-center rounded-full border border-[var(--line)] text-[var(--fg-2)] transition-all hover:border-[#c9a227] hover:text-[var(--fg)] disabled:opacity-35"
          >
            <Minus size={17} />
          </button>

          <div className="num flex min-w-[92px] flex-col items-center rounded-2xl border border-[var(--line)] bg-[var(--bg)]/60 px-3 py-1.5">
            <span className="text-[26px] font-extrabold leading-none">
              {fa(count)}
            </span>
            <span className="mt-0.5 text-[10px] text-[var(--fg-2)]">
              انجام‌شده
            </span>
          </div>

          <div className="num flex min-w-[92px] flex-col items-center rounded-2xl border border-[var(--line)] bg-[var(--bg)]/60 px-3 py-1.5">
            <span className="text-[26px] font-extrabold leading-none text-[#1e8b6a]">
              {fa(p.remaining)}
            </span>
            <span className="mt-0.5 text-[10px] text-[var(--fg-2)]">
              باقی‌مانده
            </span>
          </div>
        </div>

        {/* اقدامات فرعی */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-dashed border-[var(--line)] pt-4">
          <button
            type="button"
            onClick={() => {
              if (editing) setEditing(false);
              setDraft(String(count));
              setEditing((v) => !v);
            }}
            className="flex items-center gap-1.5 rounded-full border border-[var(--line)] px-3 py-1.5 text-[12px] text-[var(--fg-2)] transition-colors hover:border-[#c9a227] hover:text-[var(--fg)]"
          >
            <PenLine size={13} /> ثبت دستی تعداد
          </button>

          <button
            type="button"
            onClick={() => {
              if (confirming) {
                onReset();
                setConfirming(false);
              } else {
                setConfirming(true);
                window.setTimeout(() => setConfirming(false), 4000);
              }
            }}
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] transition-colors ${
              confirming
                ? "border-[#b4443a] bg-[#b4443a]/10 text-[#b4443a]"
                : "border-[var(--line)] text-[var(--fg-2)] hover:border-[#b4443a]/60 hover:text-[#b4443a]"
            }`}
          >
            <RotateCcw size={13} />
            {confirming ? "برای بازنشانی دوباره بزنید" : "بازنشانی"}
          </button>

          {p.complete && (
            <span className="flex items-center gap-1.5 rounded-full bg-[#1e8b6a]/12 px-3 py-1.5 text-[12px] font-bold text-[#1e8b6a]">
              <Check size={13} strokeWidth={3} /> هدف امروز انجام شد
            </span>
          )}
        </div>

        {editing && (
          <div className="anim-rise mt-3 flex flex-wrap items-center gap-2 rounded-2xl border border-[#c9a227]/45 bg-[#c9a227]/8 p-3">
            <label className="text-[12.5px] text-[var(--fg-2)]" htmlFor={`m-${dhikr.id}`}>
              تعداد انجام‌شده را وارد کنید:
            </label>
            <input
              id={`m-${dhikr.id}`}
              ref={inputRef}
              inputMode="numeric"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitManual();
                if (e.key === "Escape") setEditing(false);
              }}
              className="num w-28 rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3 py-1.5 text-center text-[15px] font-bold outline-none focus:border-[#c9a227]"
            />
            <button
              type="button"
              onClick={commitManual}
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
