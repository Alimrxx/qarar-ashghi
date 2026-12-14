"use client";

import { useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Clock, ListOrdered, Timer } from "lucide-react";
import { useStore, daySummary, dhikrProgress } from "@/lib/store";
import {
  fa,
  formatHijri,
  formatJalali,
  fromKey,
  getRajabWindow,
} from "@/lib/dates";
import { Bar, Islimi, Reveal, Skeleton } from "@/components/ui";
import { DhikrCard } from "@/components/dhikr-card";
import { PageClockBadge } from "@/components/live-clock";

export default function RozanePage() {
  const { store, ready, today, counts, bump, setCount, resetDhikr } = useStore();
  const hijriOffset = store.settings.rajab.hijriOffset ?? 0;

  const data = useMemo(() => {
    const now = fromKey(today);
    const dhikrs = [...store.dhikrs].sort((a, b) => a.order - b.order);
    const summary = daySummary(dhikrs, counts);
    const rajab = getRajabWindow(now, store.settings.rajab);
    return { now, dhikrs, summary, rajab };
  }, [store.dhikrs, store.settings.rajab, counts, today]);

  if (!ready) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 pb-24 pt-10 sm:px-6">
        <Skeleton className="h-24 w-full" />
        <div className="mt-6 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
          <div className="space-y-5">
            <Skeleton className="h-72 w-full rounded-3xl" />
            <Skeleton className="h-72 w-full rounded-3xl" />
          </div>
          <Skeleton className="h-96 w-full rounded-3xl" />
        </div>
      </div>
    );
  }

  const { now, dhikrs, summary, rajab } = data;
  const allDone = summary.allDone;

  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-24 pt-10 sm:px-6">
      {/* سربرگ بخش */}
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-bl from-[#073b2c] via-[#0b2a22] to-[#04231a] px-6 py-8 text-[#efe6d5] sm:px-9 sm:py-10">
        <div className="tile-pattern pointer-events-none absolute inset-0 opacity-[0.1]" />
        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-2.5 text-[11px] font-bold tracking-[0.3em] text-[#e9c766]">
              <span className="h-px w-8 bg-[#c9a227]" />
              DAILY REMEMBRANCE
            </div>
            <h1 className="mt-4 text-[clamp(2rem,5.5vw,3.4rem)] font-extrabold leading-tight">
              روزانهٔ ماه رجب
            </h1>
            <p className="mt-3 max-w-xl text-[14px] leading-8 text-[#a9bdb4]">
              ذکرشمار اختصاصیِ پنج ذکر اصلی. هر کارت شمارندهٔ مستقل خودش را
              دارد و تمام تغییرات به‌صورت خودکار ذخیره می‌شود.
            </p>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-3 text-[#a9bdb4]">
            <PageClockBadge />
            <div>
              <div className="text-[11px]">تاریخ شمسی</div>
              <div className="num mt-1 text-[14px] font-bold text-[#f7f2e8]">
                {formatJalali(now, true)}
              </div>
            </div>
            <div>
              <div className="text-[11px]">تاریخ قمری</div>
              <div className="num mt-1 text-[14px] font-bold text-[#f7f2e8]">
                {formatHijri(now, hijriOffset)}
              </div>
            </div>
            <div>
              <div className="text-[11px]">روز رجب</div>
              <div className="num mt-1 text-[14px] font-bold text-[#e9c766]">
                {rajab.status === "active"
                  ? `${fa(rajab.currentDay)} از ${fa(rajab.totalDays)}`
                  : "—"}
              </div>
            </div>
          </div>
        </div>
        <div className="relative mt-7 h-px bg-gradient-to-l from-transparent via-[#c9a227]/70 to-transparent" />
        <div className="relative mt-5 flex flex-wrap gap-x-8 gap-y-2 text-[12.5px] text-[#a9bdb4]">
          <span className="num">
            مجموع امروز: <b className="text-[#f7f2e8]">{fa(summary.doneTotal)}</b>{" "}
            از <b className="text-[#f7f2e8]">{fa(summary.targetTotal)}</b> مرتبه
          </span>
          <span className="num">
            ذکرهای تکمیل‌شده:{" "}
            <b className="text-[#6fbfa4]">{fa(summary.completed)}</b> از{" "}
            <b className="text-[#f7f2e8]">{fa(dhikrs.length)}</b>
          </span>
          <span className="num">
            زمان باقی‌مانده (تخمینی):{" "}
            <b className="text-[#e9c766]">
              {fa(summary.minutesRemaining)} دقیقه
            </b>
          </span>
        </div>
      </header>

      {/* پیام تکمیل */}
      <AnimatePresence>
        {allDone && (
          <motion.div
            initial={{ opacity: 0, y: -12, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -12, height: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div
              className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#1e8b6a]/50 bg-[#1e8b6a]/10 px-6 py-4"
            >
              <div className="flex items-center gap-3">
                <CheckCircle2 className="text-[#1e8b6a]" size={22} />
                <div>
                  <div className="text-[15px] font-extrabold">
                    قرار امروز انجام شد — تمام {fa(dhikrs.length)} ذکر تکمیل شد
                  </div>
                  <div className="num mt-0.5 text-[12.5px] text-[var(--fg-2)]">
                    مجموع {fa(summary.doneTotal)} مرتبه در حدود{" "}
                    {fa(summary.minutesTotal)} دقیقه
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Link
                  href="/gozaresh"
                  className="rounded-full bg-[#0e5c46] px-5 py-2.5 text-[13.5px] font-bold text-[#f7f2e8] transition-colors hover:bg-[#146b51]"
                >
                  مشاهدهٔ گزارش
                </Link>
                <span className="num rounded-full border border-[var(--line)] px-5 py-2.5 text-[12.5px] text-[var(--fg-2)]">
                  شمارش پس از تکمیل هدف ادامه می‌یابد
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        {/* ===== ستون اصلی: ذکرها ===== */}
        <div className="order-first lg:order-none">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[17px] font-extrabold">
              ذکرهای امروز ({fa(dhikrs.length)})
            </h2>
            <span className="num text-[12.5px] text-[var(--fg-2)]">
              {fa(Math.round(summary.pct * 100))}٪ کامل شده
            </span>
          </div>
          <Bar value={summary.pct} tone="gold" height={6} />

          <div className="mt-5 space-y-5">
            {dhikrs.map((d, i) => (
              <Reveal key={d.id} delay={Math.min(i * 0.06, 0.3)} y={16}>
                <DhikrCard
                  dhikr={d}
                  index={i}
                  count={counts[d.id] ?? 0}
                  showTime={store.settings.showTimes}
                  onBump={(delta) => bump(d.id, delta)}
                  onSet={(v) => setCount(d.id, v)}
                  onReset={() => resetDhikr(d.id)}
                />
              </Reveal>
            ))}
            {dhikrs.length === 0 && (
              <div className="rounded-3xl border border-dashed border-[var(--line)] p-10 text-center">
                <p className="text-[14.5px] text-[var(--fg-2)]">
                  هنوز ذکری ثبت نشده است.
                </p>
                <Link
                  href="/settings"
                  className="mt-4 inline-block rounded-full bg-[#0e5c46] px-6 py-2.5 text-[13.5px] font-bold text-[#f7f2e8]"
                >
                  افزودن ذکر
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* ===== ریل چسبان ===== */}
        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          {/* کارت ویژه */}
          <div className="relative overflow-hidden rounded-3xl border border-[#c9a227]/45 bg-gradient-to-br from-[#073b2c] to-[#04231a] p-6 text-[#efe6d5] shadow-[0_30px_70px_-45px_rgba(201,162,39,0.9)]">
            <div className="tile-pattern pointer-events-none absolute inset-0 opacity-[0.14]" />
            <div className="relative">
              <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.24em] text-[#e9c766]">
                <Timer size={14} /> برنامهٔ ویژهٔ امروز
              </div>
              <h3 className="mt-3 text-[clamp(1.2rem,2.6vw,1.55rem)] font-extrabold leading-snug">
                ۱۰ دقیقه در روز، یک قرار عاشقانه با خدا
              </h3>

              <div className="mt-5 grid grid-cols-2 gap-3">
                {[
                  {
                    k: "مجموع زمان تقریبی",
                    v: `${fa(summary.minutesTotal)} دقیقه`,
                  },
                  {
                    k: "تعداد کل اذکار روزانه",
                    v: `${fa(summary.targetTotal)} مرتبه`,
                  },
                  {
                    k: "ذکرهای تکمیل‌شده",
                    v: `${fa(summary.completed)}`,
                    green: true,
                  },
                  {
                    k: "ذکرهای باقی‌مانده",
                    v: `${fa(summary.remaining)}`,
                    gold: true,
                  },
                ].map((x) => (
                  <div
                    key={x.k}
                    className="rounded-2xl border border-[#efe6d5]/14 bg-[#efe6d5]/[0.05] p-3.5"
                  >
                    <div className="text-[10.5px] leading-4 text-[#a9bdb4]">
                      {x.k}
                    </div>
                    <div
                      className={`num mt-1.5 text-[19px] font-extrabold ${
                        x.green
                          ? "text-[#6fbfa4]"
                          : x.gold
                            ? "text-[#e9c766]"
                            : "text-[#f7f2e8]"
                      }`}
                    >
                      {x.v}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between text-[11.5px] text-[#a9bdb4]">
                  <span>درصد پیشرفت روزانه</span>
                  <span className="num font-extrabold text-[#e9c766]">
                    {fa(Math.round(summary.pct * 100))}٪
                  </span>
                </div>
                <Bar value={summary.pct} tone="gold" height={9} />
              </div>

              <div className="mt-4 flex items-center justify-between rounded-2xl border border-[#c9a227]/30 bg-[#c9a227]/10 px-4 py-3 text-[12.5px]">
                <span className="text-[#a9bdb4]">
                  زمان تقریبی باقی‌مانده
                </span>
                <span className="num text-[17px] font-extrabold text-[#e9c766]">
                  {fa(summary.minutesRemaining)} دقیقه
                </span>
              </div>

              <p className="mt-4 text-[11px] leading-6 text-[#7d918a]">
                زمان‌ها تخمینی‌اند و به‌عنوان زمان قطعی نمایش داده نمی‌شوند.
              </p>
            </div>
          </div>

          {/* برنامه امروز من */}
          <div className="rounded-3xl border border-[var(--line)] bg-[var(--panel)] p-6">
            <div className="flex items-center gap-2">
              <ListOrdered size={16} className="text-[#c9a227]" />
              <h3 className="text-[15.5px] font-extrabold">برنامهٔ امروز من</h3>
            </div>
            <Islimi className="mt-3 h-6 w-32 opacity-70" />

            <ol className="mt-4 space-y-1">
              {dhikrs.map((d, i) => {
                const p = dhikrProgress(d, counts);
                return (
                  <li
                    key={d.id}
                    className="flex items-center gap-3 border-b border-[var(--line)] py-3 last:border-0"
                  >
                    <span
                      className={`num grid h-7 w-7 shrink-0 place-items-center rounded-full text-[11px] font-extrabold ${
                        p.complete
                          ? "bg-[#1e8b6a] text-[#f7f2e8]"
                          : "border border-[var(--line)] text-[var(--fg-2)]"
                      }`}
                    >
                      {p.complete ? "✓" : fa(i + 1)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13.5px] font-bold">
                        {d.name}
                      </div>
                      <div className="num mt-0.5 text-[11px] text-[var(--fg-2)]">
                        {fa(p.done)}/{fa(d.daily)} مرتبه
                      </div>
                    </div>
                    <div className="num flex shrink-0 items-center gap-1 text-[12px] text-[var(--fg-2)]">
                      <Clock size={12} className="text-[#c9a227]" />
                      {fa(d.minutes)} دقیقه
                    </div>
                  </li>
                );
              })}
            </ol>

            <div className="mt-4 flex items-center justify-between rounded-2xl bg-[#0e5c46]/[0.07] px-4 py-3">
              <span className="text-[12.5px] text-[var(--fg-2)]">
                مجموع زمان تقریبی تکمیل همهٔ ذکرها
              </span>
              <span className="num text-[16px] font-extrabold">
                {fa(summary.minutesTotal)} دقیقه
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
