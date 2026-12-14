"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CalendarCheck, ChevronLeft, ChevronRight } from "lucide-react";
import { useStore, daySummary, dhikrProgress } from "@/lib/store";
import {
  addDays,
  fa,
  formatGregorian,
  formatHijri,
  formatJalali,
  formatJalaliShort,
  fromKey,
  getRajabWindow,
  keyOf,
  WEEKDAYS,
} from "@/lib/dates";
import { getRajabOccasions } from "@/lib/content";
import { Bar, Islimi, Reveal, SectionHead, Skeleton } from "@/components/ui";
import { CalendarClockBanner } from "@/components/live-clock";

type Status = "none" | "partial" | "full";

export default function TaqvimPage() {
  const { store, ready, today } = useStore();
  const [selected, setSelected] = useState<string | null>(null);
  const hijriOffset = store.settings.rajab.hijriOffset ?? 0;

  const data = useMemo(() => {
    const now = fromKey(today);
    const w = getRajabWindow(now, store.settings.rajab);
    const occasions = getRajabOccasions(w.start, true, w.totalDays);
    const dhikrs = [...store.dhikrs].sort((a, b) => a.order - b.order);
    const days = Array.from({ length: w.totalDays }, (_, i) => {
      const date = addDays(w.start, i);
      const key = keyOf(date);
      const rec = store.days[key];
      const counts = rec?.counts ?? {};
      const summary = daySummary(dhikrs, counts);
      const hasAny = dhikrs.some((d) => (counts[d.id] ?? 0) > 0);
      const status: Status = !hasAny
        ? "none"
        : summary.allDone
          ? "full"
          : "partial";
      const dayOccasions = occasions.filter((o) => o.day === i + 1);
      const isHoliday =
        date.getDay() === 5 || dayOccasions.some((o) => o.holiday);
      return {
        n: i + 1,
        date,
        key,
        counts,
        summary,
        status,
        hasAny,
        dayOccasions,
        isHoliday,
      };
    });
    const defaultSel =
      days.find((d) => d.key === today)?.key ??
      [...days].reverse().find((d) => d.hasAny)?.key ??
      days[0]?.key ??
      null;
    return { w, days, dhikrs, todayKey: today, defaultSel };
  }, [store, today]);

  if (!ready) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 pb-24 pt-10 sm:px-6">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="mt-6 h-[420px] w-full rounded-3xl" />
      </div>
    );
  }

  const { w, days, dhikrs, todayKey } = data;
  const selKey = selected ?? data.defaultSel;
  const sel = days.find((d) => d.key === selKey) ?? days[0];
  const lead = (w.start.getDay() - 6 + 7) % 7;
  const fullCount = days.filter((d) => d.status === "full").length;
  const partialCount = days.filter((d) => d.status === "partial").length;
  const selOccasions = sel?.dayOccasions ?? [];

  const tone: Record<Status, string> = {
    full: "border-[#1e8b6a] bg-[linear-gradient(160deg,#1e8b6a,#0e5c46)] text-[#f7f2e8] shadow-[0_14px_30px_-18px_rgba(30,139,106,0.95)]",
    partial:
      "border-[#c9a227] bg-[linear-gradient(160deg,rgba(233,199,102,0.95),rgba(201,162,39,0.85))] text-[#061710] shadow-[0_14px_30px_-18px_rgba(201,162,39,0.95)]",
    none: "border-[var(--line)] bg-[var(--bg-2)]/70 text-[var(--fg-2)] hover:border-[#c9a227]/60",
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-24 pt-10 sm:px-6">
      <SectionHead
        eyebrow="RAJAB CALENDAR"
        title="تقویم و تاریخچهٔ ماه رجب"
        desc={`تمام ${fa(w.totalDays)} روز ماه رجب مطابق تقویم رسمی ایران (Time.ir) اینجا نمایش داده می‌شود و رأس ساعت ۰۰:۰۰ (۱۲ شب) به‌صورت خودکار به روز بعد می‌رود. روزهای کامل سبز، روزهای ناقص طلایی و روزهای شروع‌نشده خاکستری‌اند.`}
      />

      {/* ساعت زنده و تاریخ دقیق امروز */}
      <CalendarClockBanner />

      {/* نوار خلاصه */}
      <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { k: "کل روزهای ماه", v: fa(w.totalDays), tone: "text-[var(--fg)]" },
          { k: "روزهای کامل", v: fa(fullCount), tone: "text-[#1e8b6a]" },
          { k: "روزهای ناقص", v: fa(partialCount), tone: "text-[#c9a227]" },
          {
            k: "روزهای ثبت‌نشده",
            v: fa(w.totalDays - fullCount - partialCount),
            tone: "text-[var(--fg-2)]",
          },
        ].map((s) => (
          <div
            key={s.k}
            className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] px-4 py-4"
          >
            <div className="text-[11.5px] text-[var(--fg-2)]">{s.k}</div>
            <div className={`num mt-1.5 text-[26px] font-extrabold ${s.tone}`}>
              {s.v}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        {/* ===== شبکهٔ تقویم ===== */}
        <div className="rounded-3xl border border-[var(--line)] bg-[var(--panel)] p-4 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="num text-[11px] font-bold tracking-[0.18em] text-[#8a6e1c] dark:text-[#e9c766]">
                {fa(w.hijriYear)} ه‍.ق • تقویم رسمی ایران
              </div>
              <h2 className="mt-1 text-[19px] font-extrabold">ماه رجب</h2>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="num text-[12.5px] text-[var(--fg-2)]">
                {formatJalali(w.start)} تا {formatJalali(w.end)}
              </span>
              {selected &&
                selected !== todayKey &&
                days.some((d) => d.key === todayKey) && (
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    className="rounded-full border border-[#c9a227]/60 bg-[#c9a227]/10 px-3 py-1 text-[11px] font-bold text-[#8a6e1c] transition-colors hover:bg-[#c9a227]/20 dark:text-[#e9c766]"
                  >
                    امروز
                  </button>
                )}
            </div>
          </div>

          {/* سرروزها */}
          <div className="mb-2 grid grid-cols-7 gap-1.5 sm:gap-2">
            {["ش", "ی", "د", "س", "چ", "پ", "ج"].map((d) => (
              <div
                key={d}
                className="py-1 text-center text-[11.5px] font-bold text-[var(--fg-2)]"
              >
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5">
            {Array.from({ length: lead }, (_, i) => (
              <div key={`e-${i}`} />
            ))}
            {days.map((d) => {
              const active = d.key === selKey;
              const isToday = d.key === todayKey;
              return (
                <motion.button
                  key={d.key}
                  type="button"
                  onClick={() => setSelected(d.key === todayKey ? null : d.key)}
                  whileTap={{ scale: 0.93 }}
                  className={`relative flex aspect-square flex-col items-center justify-center rounded-xl border transition-all duration-300 sm:rounded-2xl ${tone[d.status]} ${
                    active
                      ? "ring-2 ring-[#c9a227] ring-offset-2 ring-offset-[var(--bg)]"
                      : ""
                  }`}
                  title={`${fa(d.n)} رجب (${formatJalaliShort(d.date)}) — ${fa(Math.round(d.summary.pct * 100))}٪${d.dayOccasions.length ? ` • ${d.dayOccasions[0].title}` : ""}`}
                >
                  <span
                    className={`num text-[14.5px] font-extrabold leading-none sm:text-[17px] ${
                      d.isHoliday && d.status === "none"
                        ? "text-[#b4443a] dark:text-[#f08c82]"
                        : ""
                    }`}
                  >
                    {fa(d.n)}
                  </span>
                  <span className="num mt-1 hidden text-[9px] leading-none opacity-80 sm:block">
                    {formatJalaliShort(d.date)}
                  </span>
                  {d.dayOccasions.length > 0 && (
                    <span
                      className={`absolute left-1.5 top-1.5 h-1.5 w-1.5 rounded-full ${
                        d.status === "partial" ? "bg-[#061710]" : "bg-[#c9a227]"
                      }`}
                      aria-hidden="true"
                    />
                  )}
                  {isToday && (
                    <span
                      className="absolute -top-1.5 -right-1.5 h-3 w-3 rounded-full border-2 border-[var(--bg)] bg-[#b4443a]"
                      title="امروز"
                    />
                  )}
                  {d.hasAny && (
                    <span className="num absolute bottom-1 text-[8px] font-bold leading-none opacity-90">
                      {fa(Math.round(d.summary.pct * 100))}٪
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>

          {/* راهنمای رنگ‌ها */}
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--line)] pt-4 text-[11.5px] text-[var(--fg-2)]">
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-[#1e8b6a]" /> روز کامل
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-[#c9a227]" /> روز ناقص
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-[var(--bg-2)] ring-1 ring-[var(--line)]" />{" "}
              شروع‌نشده
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#b4443a]" /> امروز
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#c9a227]" /> دارای مناسبت
            </span>
            <span className="flex items-center gap-1.5">
              <span className="font-extrabold text-[#b4443a] dark:text-[#f08c82]">
                ۱۳
              </span>{" "}
              تعطیل / جمعه
            </span>
          </div>
        </div>

        {/* ===== جزئیات روز انتخاب‌شده ===== */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <AnimatePresence mode="wait">
            {sel && (
              <motion.div
                key={sel.key}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--panel)]"
              >
                <div className="relative bg-gradient-to-bl from-[#073b2c] to-[#04231a] px-6 py-5 text-[#efe6d5]">
                  <div className="tile-pattern pointer-events-none absolute inset-0 opacity-[0.12]" />
                  <div className="relative flex items-start justify-between gap-3">
                    <div>
                      <div className="text-[11px] tracking-[0.2em] text-[#c9a227]">
                        {WEEKDAYS[sel.date.getDay()]}
                      </div>
                      <div className="mt-1.5 text-[21px] font-extrabold">
                        {fa(sel.n)} رجب
                      </div>
                      <div className="num mt-1 text-[12.5px] text-[#f7f2e8]/90">
                        {formatJalali(sel.date)}
                      </div>
                      <div className="num text-[12px] text-[#e9c766]">
                        {formatHijri(sel.date, hijriOffset)}
                      </div>
                      <div className="num text-[11px] text-[#9fb5ab]">
                        {formatGregorian(sel.date)}
                      </div>
                    </div>
                    <div className="text-left">
                      <div className="num text-[38px] font-extrabold leading-none text-[#e9c766]">
                        {fa(Math.round(sel.summary.pct * 100))}٪
                      </div>
                      <div className="mt-1 text-[10.5px] text-[#a9bdb4]">
                        پیشرفت برنامه
                      </div>
                    </div>
                  </div>
                  <div className="relative mt-4">
                    <Bar value={sel.summary.pct} tone="gold" height={7} />
                  </div>
                </div>

                {selOccasions.length > 0 && (
                  <div className="space-y-3 border-b border-[var(--line)] bg-[#c9a227]/10 px-6 py-4">
                    {selOccasions.map((occ) => (
                      <div key={occ.id}>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-[#8a6e1c] dark:text-[#e9c766]">
                          <CalendarCheck size={13} /> {occ.kind}
                          {occ.holiday && (
                            <span className="rounded-full bg-[#b4443a]/15 px-2 py-0.5 text-[10px] text-[#b4443a] dark:text-[#f08c82]">
                              تعطیل رسمی
                            </span>
                          )}
                        </div>
                        <div className="mt-1 text-[14px] font-extrabold">
                          {occ.title}
                        </div>
                        <p className="mt-1 text-[12px] leading-6 text-[var(--fg-2)]">
                          {occ.desc}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-3 gap-3 px-6 pt-5">
                  {[
                    {
                      k: "انجام‌شده",
                      v: fa(sel.summary.doneTotal),
                      c: "text-[var(--fg)]",
                    },
                    {
                      k: "باقی‌مانده",
                      v: fa(Math.max(sel.summary.targetTotal - sel.summary.doneTotal, 0)),
                      c: "text-[#c9a227]",
                    },
                    {
                      k: "ذکرهای کامل",
                      v: `${fa(sel.summary.completed)}/${fa(dhikrs.length)}`,
                      c: "text-[#1e8b6a]",
                    },
                  ].map((x) => (
                    <div
                      key={x.k}
                      className="rounded-xl border border-[var(--line)] px-3 py-3 text-center"
                    >
                      <div className="text-[10.5px] text-[var(--fg-2)]">
                        {x.k}
                      </div>
                      <div className={`num mt-1 text-[20px] font-extrabold ${x.c}`}>
                        {x.v}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="px-6 pb-2 pt-4 text-[11.5px] text-[var(--fg-2)]">
                  زمان تقریبی برنامهٔ این روز:{" "}
                  <b className="num text-[var(--fg)]">
                    {fa(sel.summary.minutesTotal)} دقیقه
                  </b>{" "}
                  • {fa(sel.summary.targetTotal)} مرتبه
                </div>

                <div className="space-y-3.5 px-6 pb-6 pt-2">
                  {dhikrs.map((d) => {
                    const p = dhikrProgress(d, sel.counts);
                    return (
                      <div key={d.id}>
                        <div className="mb-1.5 flex items-center justify-between gap-2 text-[12.5px]">
                          <span className="truncate font-bold">{d.name}</span>
                          <span className="num shrink-0 text-[11.5px] text-[var(--fg-2)]">
                            {fa(p.done)}/{fa(d.daily)}
                          </span>
                        </div>
                        <Bar
                          value={p.pct}
                          tone={p.complete ? "gold" : "jade"}
                          height={6}
                        />
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between border-t border-[var(--line)] px-6 py-4">
                  <span className="flex items-center gap-2 text-[12px] text-[var(--fg-2)]">
                    <Islimi className="h-4 w-20 opacity-60" />
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const idx = days.findIndex((x) => x.key === sel.key);
                        if (idx > 0) setSelected(days[idx - 1].key);
                      }}
                      disabled={days.findIndex((x) => x.key === sel.key) <= 0}
                      className="grid h-9 w-9 place-items-center rounded-full border border-[var(--line)] transition-colors hover:border-[#c9a227] disabled:opacity-35"
                      aria-label="روز قبل"
                    >
                      <ChevronRight size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const idx = days.findIndex((x) => x.key === sel.key);
                        if (idx < days.length - 1)
                          setSelected(days[idx + 1].key);
                      }}
                      disabled={
                        days.findIndex((x) => x.key === sel.key) >=
                        days.length - 1
                      }
                      className="grid h-9 w-9 place-items-center rounded-full border border-[var(--line)] transition-colors hover:border-[#c9a227] disabled:opacity-35"
                      aria-label="روز بعد"
                    >
                      <ChevronLeft size={16} />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </aside>
      </div>

      {/* نوار تاریخچه */}
      <Reveal className="mt-8">
        <div className="rounded-3xl border border-[var(--line)] bg-[var(--panel)] p-5 sm:p-6">
          <h3 className="text-[15.5px] font-extrabold">نوار تاریخچه</h3>
          <p className="mt-1.5 text-[12.5px] text-[var(--fg-2)]">
            هر ستون یک روز از ماه رجب است؛ ارتفاع ستون نشان‌دهندهٔ درصد
            تکمیل برنامهٔ آن روز است.
          </p>
          <div className="mt-5 flex h-40 items-end gap-1.5 sm:gap-2">
            {days.map((d) => (
              <button
                key={d.key}
                type="button"
                onClick={() => setSelected(d.key)}
                className="group relative flex-1"
                style={{ height: "100%" }}
                title={`${fa(d.n)} رجب`}
              >
                <span className="absolute inset-x-0 bottom-0 flex h-full items-end">
                  <span
                    className={`w-full rounded-t transition-all duration-700 ${
                      d.status === "full"
                        ? "bg-gradient-to-t from-[#073b2c] to-[#1e8b6a]"
                        : d.status === "partial"
                          ? "bg-gradient-to-t from-[#8a6e1c] to-[#e9c766]"
                          : "bg-[var(--line)]"
                    } ${d.key === selKey ? "ring-1 ring-[#c9a227]" : ""}`}
                    style={{
                      height: `${Math.max(d.summary.pct * 100, d.hasAny ? 6 : 3)}%`,
                    }}
                  />
                </span>
                <span className="num absolute inset-x-0 -bottom-5 hidden text-center text-[9px] text-[var(--fg-2)] sm:block">
                  {fa(d.n)}
                </span>
              </button>
            ))}
          </div>
          <div className="mt-7 h-px bg-[var(--line)]" />
          <p className="mt-3 text-[11.5px] text-[var(--fg-2)]">
            تاریخچهٔ تمام روزهای ماه رجب روی همین دستگاه ذخیره می‌شود و با
            تغییر روز، اطلاعات روزهای گذشته پاک نمی‌شود.
          </p>
        </div>
      </Reveal>
    </div>
  );
}
