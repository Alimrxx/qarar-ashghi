"use client";

import { useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Award,
  Flame,
  TrendingUp,
  CalendarRange,
  CheckCircle2,
} from "lucide-react";
import { useStore, daySummary } from "@/lib/store";
import { addDays, fa, fromKey, getRajabWindow, keyOf } from "@/lib/dates";
import { Bar, Islimi, Reveal, SectionHead, Skeleton } from "@/components/ui";

export default function GozareshPage() {
  const { store, ready, today } = useStore();

  const d = useMemo(() => {
    const now = fromKey(today);
    const w = getRajabWindow(now, store.settings.rajab);
    const dhikrs = [...store.dhikrs].sort((a, b) => a.order - b.order);
    const dailyTarget = dhikrs.reduce((a, x) => a + x.daily, 0);
    const minutesTarget = dhikrs.reduce((a, x) => a + x.minutes, 0);

    const days = Array.from({ length: w.totalDays }, (_, i) => {
      const date = addDays(w.start, i);
      const key = keyOf(date);
      const rec = store.days[key];
      const counts = rec?.counts ?? {};
      const summary = daySummary(dhikrs, counts);
      const hasAny = dhikrs.some((x) => (counts[x.id] ?? 0) > 0);
      return { n: i + 1, date, key, counts, summary, hasAny };
    });

    const active = days.filter((x) => x.hasAny);
    const totalDone = active.reduce((a, x) => a + x.summary.doneTotal, 0);
    const fullDays = active.filter((x) => x.summary.allDone).length;

    // بهترین روز
    let best = active[0];
    active.forEach((x) => {
      if (!best || x.summary.doneTotal > best.summary.doneTotal) best = x;
    });

    // روزهای متوالی فعالیت (تا امروز، یا تا دیروز اگر امروز هنوز آغاز نشده است)
    let streak = 0;
    if (w.status === "active") {
      const todayIdx = w.currentDay - 1;
      const startIdx = days[todayIdx]?.hasAny ? todayIdx : todayIdx - 1;
      for (let i = startIdx; i >= 0; i--) {
        if (days[i].hasAny) streak++;
        else break;
      }
    } else if (w.status === "after") {
      for (let i = days.length - 1; i >= 0; i--) {
        if (days[i].hasAny) streak++;
        else break;
      }
    }

    // هفته‌ها (قالب ۷ روزه)
    const weeks: { label: string; done: number; target: number; pct: number }[] =
      [];
    for (let s = 0; s < w.totalDays; s += 7) {
      const slice = days.slice(s, s + 7);
      const done = slice.reduce((a, x) => a + x.summary.doneTotal, 0);
      const target = dailyTarget * slice.length;
      weeks.push({
        label: `هفتهٔ ${fa(Math.floor(s / 7) + 1)}`,
        done,
        target,
        pct: target > 0 ? Math.min(done / target, 1) : 0,
      });
    }

    // پیشرفت هر ذکر در طول ماه
    const perDhikr = dhikrs.map((x) => {
      const done = active.reduce(
        (a, r) => a + (r.counts[x.id] ?? 0),
        0
      );
      const expected =
        x.daily *
        Math.max(w.status === "active" ? w.currentDay : w.elapsed, 1);
      return {
        dhikr: x,
        done,
        monthPct: x.totalMonth > 0 ? Math.min(done / x.totalMonth, 1) : 0,
        pacePct: expected > 0 ? Math.min(done / expected, 1) : 0,
      };
    });

    const monthPct =
      dailyTarget * w.totalDays > 0
        ? Math.min(totalDone / (dailyTarget * w.totalDays), 1)
        : 0;

    const monthFinished = w.status === "after";

    return {
      w,
      dhikrs,
      days,
      active,
      totalDone,
      fullDays,
      best,
      streak,
      weeks,
      perDhikr,
      monthPct,
      dailyTarget,
      minutesTarget,
      monthFinished,
      activeDays: active.length,
    };
  }, [store, today]);

  if (!ready) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 pb-24 pt-10 sm:px-6">
        <Skeleton className="h-24 w-full" />
        <div className="mt-6 grid gap-5 lg:grid-cols-3">
          <Skeleton className="h-64 rounded-3xl lg:col-span-2" />
          <Skeleton className="h-64 rounded-3xl" />
        </div>
      </div>
    );
  }

  const maxDay = Math.max(
    ...d.days.map((x) => x.summary.doneTotal),
    1
  );

  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-24 pt-10 sm:px-6">
      <SectionHead
        eyebrow="PROGRESS REPORT"
        title="گزارش پیشرفت ماه رجب"
        desc="نمودار روزانه، هفتگی و کلیِ برنامه، به‌همراه مقایسهٔ روزها، بهترین روز و روزهای متوالی فعالیت شما."
      />

      {/* ===== کارت گزارش کلی ===== */}
      <Reveal className="mt-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-bl from-[#073b2c] via-[#0b2a22] to-[#04231a] p-6 text-[#efe6d5] sm:p-8">
          <div className="tile-pattern pointer-events-none absolute inset-0 opacity-[0.1]" />
          <div className="relative grid gap-8 lg:grid-cols-[auto_1fr] lg:items-center">
            {/* حلقهٔ پیشرفت ماه */}
            <div className="flex items-center gap-6">
              <div className="relative h-36 w-36 shrink-0">
                <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
                  <circle
                    cx="64"
                    cy="64"
                    r="54"
                    fill="none"
                    stroke="rgba(239,230,213,0.15)"
                    strokeWidth="9"
                  />
                  <motion.circle
                    cx="64"
                    cy="64"
                    r="54"
                    fill="none"
                    stroke="url(#rp)"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 54}
                    initial={{ strokeDashoffset: 2 * Math.PI * 54 }}
                    animate={{
                      strokeDashoffset:
                        2 * Math.PI * 54 * (1 - Math.min(d.monthPct, 1)),
                    }}
                    transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                  />
                  <defs>
                    <linearGradient id="rp" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#6fbfa4" />
                      <stop offset="60%" stopColor="#e9c766" />
                      <stop offset="100%" stopColor="#c9a227" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 grid place-items-center text-center">
                  <div>
                    <div className="num text-[30px] font-extrabold leading-none text-[#f7f2e8]">
                      {fa(Math.round(d.monthPct * 100))}٪
                    </div>
                    <div className="mt-1 text-[10px] text-[#c9a227]">
                      پیشرفت کل ماه
                    </div>
                  </div>
                </div>
              </div>
              <div>
                <div className="text-[11px] font-bold tracking-[0.24em] text-[#e9c766]">
                  {d.monthFinished ? "گزارش پایان ماه رجب" : "گزارش تا امروز"}
                </div>
                <h2 className="mt-2 text-[clamp(1.3rem,3vw,1.9rem)] font-extrabold leading-snug">
                  {d.monthFinished
                    ? "ماه رجب به پایان رسید — اینک کارنامهٔ شما"
                    : d.w.status === "active"
                      ? `امروز روز ${fa(d.w.currentDay)} از ${fa(d.w.totalDays)} رجب (${fa(d.w.elapsed)} روز کامل گذشته)`
                      : "ماه رجب هنوز آغاز نشده است"}
                </h2>
                <p className="mt-2 max-w-md text-[13px] leading-7 text-[#a9bdb4]">
                  {d.activeDays > 0
                    ? `در ${fa(d.activeDays)} روز این ماه برنامه ثبت کرده‌اید و مجموعاً ${fa(d.totalDone)} ذکر انجام داده‌اید.`
                    : "هنوز فعالیتی ثبت نکرده‌اید. از صفحهٔ روزانه شروع کنید."}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { k: "کل ذکرهای انجام‌شده", v: fa(d.totalDone), i: TrendingUp },
                { k: "روزهای کامل", v: fa(d.fullDays), i: CheckCircle2 },
                { k: "بهترین روز", v: d.best ? fa(d.best.n) : "—", i: Award },
                {
                  k: "روزهای متوالی فعالیت",
                  v: fa(d.streak),
                  i: Flame,
                },
              ].map((s) => (
                <div
                  key={s.k}
                  className="rounded-2xl border border-[#efe6d5]/15 bg-[#efe6d5]/[0.05] p-4"
                >
                  <s.i size={15} className="text-[#c9a227]" />
                  <div className="num mt-2.5 text-[24px] font-extrabold leading-none text-[#f7f2e8]">
                    {s.v}
                  </div>
                  <div className="mt-1.5 text-[10.5px] leading-4 text-[#a9bdb4]">
                    {s.k}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Reveal>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        {/* ===== نمودار روزانه ===== */}
        <Reveal>
          <div className="h-full rounded-3xl border border-[var(--line)] bg-[var(--panel)] p-5 sm:p-6">
            <div className="flex items-baseline justify-between">
              <h3 className="text-[15.5px] font-extrabold">
                نمودار پیشرفت روزانه
              </h3>
              <span className="num text-[11.5px] text-[var(--fg-2)]">
                تعداد ذکر انجام‌شده در هر روز
              </span>
            </div>

            <div className="mt-6 flex h-56 items-end gap-[3px] sm:gap-1.5">
              {d.days.map((x, i) => {
                const h = (x.summary.doneTotal / maxDay) * 100;
                return (
                  <div
                    key={x.key}
                    className="group relative flex-1"
                    style={{ height: "100%" }}
                  >
                    <div className="absolute inset-x-0 bottom-0 flex h-full items-end">
                      <motion.div
                        initial={{ height: 0 }}
                        whileInView={{
                          height: `${Math.max(h, x.hasAny ? 5 : 1.5)}%`,
                        }}
                        viewport={{ once: true }}
                        transition={{
                          duration: 0.7,
                          delay: Math.min(i * 0.02, 0.5),
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className={`w-full rounded-t ${
                          x.summary.allDone
                            ? "bg-gradient-to-t from-[#073b2c] to-[#1e8b6a]"
                            : x.hasAny
                              ? "bg-gradient-to-t from-[#8a6e1c] to-[#e9c766]"
                              : "bg-[var(--line)]"
                        }`}
                      />
                    </div>
                    <div className="pointer-events-none absolute -top-1 left-1/2 z-10 hidden -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg border border-[var(--line)] bg-[var(--panel-solid)] px-2.5 py-1.5 text-[11px] shadow-lg group-hover:block">
                      <b className="num">{fa(x.n)} رجب</b>
                      <span className="num mr-2 text-[var(--fg-2)]">
                        {fa(x.summary.doneTotal)} مرتبه
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-2 flex justify-between border-t border-[var(--line)] pt-2 text-[10.5px] text-[var(--fg-2)]">
              <span className="num">روز {fa(1)}</span>
              <span className="num">روز {fa(d.w.totalDays)}</span>
            </div>
          </div>
        </Reveal>

        {/* ===== نمودار هفتگی ===== */}
        <Reveal delay={0.1}>
          <div className="h-full rounded-3xl border border-[var(--line)] bg-[var(--panel)] p-5 sm:p-6">
            <div className="flex items-baseline justify-between">
              <h3 className="text-[15.5px] font-extrabold">نمودار هفتگی</h3>
              <span className="text-[11.5px] text-[var(--fg-2)]">
                هر هفتهٔ ۷ روزه
              </span>
            </div>
            <ul className="mt-5 space-y-4">
              {d.weeks.map((w, i) => (
                <li key={w.label}>
                  <div className="mb-1.5 flex items-center justify-between text-[12.5px]">
                    <span className="font-bold">{w.label}</span>
                    <span className="num text-[var(--fg-2)]">
                      {fa(w.done)} / {fa(w.target)} •{" "}
                      <b className="text-[var(--fg)]">
                        {fa(Math.round(w.pct * 100))}٪
                      </b>
                    </span>
                  </div>
                  <Bar value={w.pct} tone={w.pct >= 1 ? "gold" : "jade"} height={9} delay={i * 80} />
                </li>
              ))}
            </ul>
            <div className="mt-5 rounded-2xl bg-[#0e5c46]/[0.07] px-4 py-3 text-[12px] text-[var(--fg-2)]">
              میانگین روزانهٔ شما تا امروز:{" "}
              <b className="num text-[var(--fg)]">
                {fa(
                  Math.round(
                    d.totalDone / Math.max(d.activeDays || d.w.elapsed || 1, 1)
                  )
                )}{" "}
                مرتبه
              </b>
            </div>
          </div>
        </Reveal>
      </div>

      {/* ===== پیشرفت هر ذکر ===== */}
      <Reveal className="mt-6">
        <div className="rounded-3xl border border-[var(--line)] bg-[var(--panel)] p-5 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-[15.5px] font-extrabold">
              درصد پیشرفت هر ذکر
            </h3>
            <span className="text-[11.5px] text-[var(--fg-2)]">
              نسبت به تعداد کل موردنیاز ماه
            </span>
          </div>
          <div className="mt-5 grid gap-x-8 gap-y-5 md:grid-cols-2">
            {d.perDhikr.map((x) => (
              <div key={x.dhikr.id}>
                <div className="mb-1.5 flex items-center justify-between gap-3 text-[13px]">
                  <span className="truncate font-bold">{x.dhikr.name}</span>
                  <span className="num shrink-0 text-[11.5px] text-[var(--fg-2)]">
                    {fa(x.done)} / {fa(x.dhikr.totalMonth)} •{" "}
                    <b className="text-[#c9a227]">
                      {fa(Math.round(x.monthPct * 100))}٪
                    </b>
                  </span>
                </div>
                <Bar value={x.monthPct} tone="gold" height={8} />
                <div className="mt-1.5 text-[11px] text-[var(--fg-2)]">
                  همگام با برنامه:{" "}
                  <b
                    className={
                      x.pacePct >= 1 ? "text-[#1e8b6a]" : "text-[#c9a227]"
                    }
                  >
                    {fa(Math.round(x.pacePct * 100))}٪
                  </b>
                  {x.pacePct < 1 && " (برای رسیدن به هدف ماه)"}
                </div>
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      {/* ===== مقایسهٔ روزها ===== */}
      <Reveal className="mt-6">
        <div className="rounded-3xl border border-[var(--line)] bg-[var(--panel)] p-5 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-[15.5px] font-extrabold">
              مقایسهٔ عملکرد روزهای مختلف
            </h3>
            <span className="flex items-center gap-1.5 text-[11.5px] text-[var(--fg-2)]">
              <CalendarRange size={13} /> فقط روزهای دارای فعالیت
            </span>
          </div>

          {d.active.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-[var(--line)] px-6 py-10 text-center">
              <p className="text-[14px] text-[var(--fg-2)]">
                هنوز داده‌ای برای نمایش وجود ندارد.
              </p>
              <Link
                href="/roozane"
                className="mt-4 inline-block rounded-full bg-[#0e5c46] px-6 py-2.5 text-[13.5px] font-bold text-[#f7f2e8]"
              >
                شروع ذکرشمار
              </Link>
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {[...d.active]
                .sort((a, b) => b.summary.doneTotal - a.summary.doneTotal)
                .slice(0, 10)
                .map((x, i) => (
                  <div key={x.key} className="flex items-center gap-3">
                    <span className="num w-16 shrink-0 text-[12px] text-[var(--fg-2)]">
                      {fa(x.n)} رجب
                    </span>
                    <div className="min-w-0 flex-1">
                      <Bar
                        value={x.summary.doneTotal / maxDay}
                        tone={
                          x.summary.allDone
                            ? "jade"
                            : i === 0
                              ? "gold"
                              : "tile"
                        }
                        height={12}
                      />
                    </div>
                    <span className="num w-24 shrink-0 text-left text-[12px] font-bold">
                      {fa(x.summary.doneTotal)} مرتبه
                    </span>
                    <span className="num hidden w-12 shrink-0 text-left text-[11.5px] text-[var(--fg-2)] sm:block">
                      {fa(Math.round(x.summary.pct * 100))}٪
                    </span>
                  </div>
                ))}
            </div>
          )}
        </div>
      </Reveal>

      {/* ===== کارت جمع‌بندی ===== */}
      <Reveal className="mt-6">
        <div className="relative overflow-hidden rounded-3xl border border-[#c9a227]/45 bg-[#c9a227]/[0.07] p-6 sm:p-8">
          <div className="absolute inset-0 tile-pattern opacity-[0.06]" />
          <div className="relative flex flex-wrap items-center justify-between gap-6">
            <div className="max-w-xl">
              <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.24em] text-[#8a6e1c]">
                <Award size={14} /> کارنامهٔ ماه رجب
              </div>
              <h3 className="mt-3 text-[clamp(1.2rem,3vw,1.7rem)] font-extrabold leading-snug">
                {d.monthFinished
                  ? "ماه رجب تمام شد؛ آنچه ماند، ذکرهایی است که ماندگار شد."
                  : "هر روز که بگذرد، این کارنامه کامل‌تر می‌شود."}
              </h3>
              <Islimi className="mt-4 h-7 w-44" />
              <p className="mt-4 text-[13.5px] leading-8 text-[var(--fg-2)]">
                {d.best
                  ? `بهترین روز شما، ${fa(d.best.n)} رجب با ${fa(
                      d.best.summary.doneTotal
                    )} ذکر بوده است. `
                  : ""}
                {d.streak > 0
                  ? `هم‌اکنون ${fa(d.streak)} روز پیاپی فعالیت دارید.`
                  : "با یک روز فعالیت، زنجیرهٔ روزهای متوالی خود را آغاز کنید."}
              </p>
            </div>
            <div className="flex gap-3">
              <Link
                href="/roozane"
                className="rounded-full bg-gradient-to-l from-[#8a6e1c] via-[#c9a227] to-[#e9c766] px-6 py-3 text-[14px] font-extrabold text-[#061710] transition-transform hover:-translate-y-0.5"
              >
                ذکرشمار امروز
              </Link>
              <Link
                href="/taqvim"
                className="rounded-full border border-[var(--line)] px-6 py-3 text-[14px] font-bold transition-colors hover:border-[#c9a227]"
              >
                تقویم
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
