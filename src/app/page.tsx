"use client";

import Link from "next/link";
import { useMemo } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, CalendarDays, Sparkles } from "lucide-react";
import { useStore, daySummary, dhikrProgress } from "@/lib/store";
import {
  fa,
  formatHijri,
  formatJalali,
  getRajabWindow,
  keyOf,
  WEEKDAYS,
} from "@/lib/dates";
import { HADITHS } from "@/lib/content";
import { Bar, Islimi, Reveal, SectionHead, Skeleton } from "@/components/ui";

function Ring({ value }: { value: number }) {
  const r = 54;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 128 128" className="h-32 w-32 -rotate-90">
      <circle
        cx="64"
        cy="64"
        r={r}
        fill="none"
        stroke="rgba(239,230,213,0.16)"
        strokeWidth="7"
      />
      <circle
        cx="64"
        cy="64"
        r={r}
        fill="none"
        stroke="url(#ring-g)"
        strokeWidth="7"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - Math.max(0, Math.min(1, value)))}
        style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(.16,1,.3,1)" }}
      />
      <defs>
        <linearGradient id="ring-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#6fbfa4" />
          <stop offset="55%" stopColor="#e9c766" />
          <stop offset="100%" stopColor="#c9a227" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export default function HomePage() {
  const { store, ready } = useStore();

  const data = useMemo(() => {
    const now = new Date();
    const rajab = getRajabWindow(now, store.settings.rajab);
    const dhikrs = store.dhikrs;

    // مجموع انجام‌شده در همهٔ روزهای ثبت‌شده
    let totalDone = 0;
    let fullDays = 0;
    const allDays = Object.values(store.days);
    allDays.forEach((rec) => {
      let sum = 0;
      let allComplete = true;
      dhikrs.forEach((d) => {
        const c = rec.counts[d.id] ?? 0;
        sum += c;
        if (d.daily > 0 && c < d.daily) allComplete = false;
      });
      totalDone += sum;
      if (allComplete && dhikrs.length > 0) fullDays += 1;
    });

    const dailyTarget = dhikrs.reduce((a, d) => a + d.daily, 0);
    const monthTarget = dailyTarget * rajab.totalDays;
    const overall = monthTarget > 0 ? Math.min(totalDone / monthTarget, 1) : 0;
    const elapsed = Math.max(rajab.elapsed, 1);
    const toToday =
      dailyTarget * elapsed > 0
        ? Math.min(totalDone / (dailyTarget * elapsed), 1)
        : 0;

    const tk = keyOf(now);
    const todayCounts = store.days[tk]?.counts ?? {};
    const summary = daySummary(dhikrs, todayCounts);

    return {
      now,
      rajab,
      totalDone,
      fullDays,
      overall,
      toToday,
      dailyTarget,
      summary,
      todayCounts,
      daysRecorded: allDays.length,
    };
  }, [store]);

  const { rajab, now } = data;
  const pctOverall = ready ? `${fa(Math.round(data.overall * 100))}٪` : "—";
  const pctToToday = ready ? `${fa(Math.round(data.toToday * 100))}٪` : "—";
  const dayLabel =
    rajab.status === "active"
      ? `روز ${fa(rajab.currentDay)} رجب`
      : rajab.status === "before"
        ? "پیش از ماه رجب"
        : "پایان ماه رجب";

  return (
    <>
      {/* ================= HERO ================= */}
      <section className="relative isolate overflow-hidden bg-[#04231a]">
        <img
          src="images/najaf-hero.jpg"
          alt="حرم مطهر امیرالمؤمنین علی(ع) در نجف اشرف"
          className="absolute inset-0 h-full w-full object-cover object-center"
          loading="eager"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to left, rgba(4,35,26,0.98) 0%, rgba(4,35,26,0.93) 30%, rgba(4,35,26,0.55) 62%, rgba(4,35,26,0.35) 100%)",
          }}
        />
        {/* پردهٔ تیرهٔ اضافی برای موبایل تا متن همیشه خوانا بماند */}
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(4,35,26,0.88),rgba(4,35,26,0.62)_45%,rgba(4,35,26,0.9))] lg:hidden" />
        <div
          className="absolute inset-x-0 bottom-0 h-40"
          style={{
            background: "linear-gradient(to top, var(--bg), transparent)",
          }}
        />
        <div className="grain absolute inset-0 opacity-40" />

        <div className="relative mx-auto max-w-[1280px] px-4 pb-24 pt-28 sm:px-6 lg:pb-28 lg:pt-36">
          <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
            {/* ستون تیتر */}
            <div>
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="flex items-center gap-3"
              >
                <span className="h-px w-10 bg-[#c9a227]" />
                <span className="text-[11px] font-bold tracking-[0.34em] text-[#e9c766]">
                  ویژه‌برنامهٔ ماه مبارک
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 26 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="mt-5 text-[clamp(3.6rem,13vw,9rem)] font-extrabold leading-[0.9] tracking-[-0.03em] text-[#f7f2e8]"
              >
                ماه <span className="gold-text">رجب</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="mt-5 max-w-lg text-[clamp(1rem,2vw,1.25rem)] leading-9 text-[#cfe0d8]"
              >
                فرصتی برای نزدیک‌تر شدن به خداوند
              </motion.p>

              {ready ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.8, delay: 0.35 }}
                  className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-[#a9bdb4]"
                >
                  <span className="flex items-center gap-1.5">
                    <CalendarDays size={14} className="text-[#c9a227]" />
                    {formatJalali(now, true)}
                  </span>
                  <span className="h-3 w-px bg-[#a9bdb4]/40" />
                  <span>{formatHijri(now)}</span>
                  <span className="h-3 w-px bg-[#a9bdb4]/40" />
                  <span className="num">{WEEKDAYS[now.getDay()]}</span>
                </motion.div>
              ) : (
                <div className="mt-7 h-4 w-64 max-w-full animate-pulse rounded-full bg-[#efe6d5]/20" />
              )}

              {/* دکمه‌ها */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.45 }}
                className="mt-9 flex flex-wrap gap-3"
              >
                <Link
                  href="/roozane"
                  className="group flex items-center gap-2 rounded-full bg-gradient-to-l from-[#8a6e1c] via-[#c9a227] to-[#e9c766] px-7 py-3.5 text-[15px] font-extrabold text-[#061710] shadow-[0_20px_44px_-22px_rgba(233,199,102,0.9)] transition-transform duration-300 hover:-translate-y-0.5"
                >
                  شروع ذکرشمار امروز
                  <ArrowLeft
                    size={17}
                    className="transition-transform duration-300 group-hover:-translate-x-1"
                  />
                </Link>
                <Link
                  href="/taqvim"
                  className="flex items-center gap-2 rounded-full border border-[#efe6d5]/30 px-7 py-3.5 text-[15px] font-bold text-[#efe6d5] backdrop-blur-sm transition-all duration-300 hover:border-[#c9a227] hover:text-[#e9c766]"
                >
                  تقویم و تاریخچه
                </Link>
              </motion.div>
            </div>

            {/* پنل دادهٔ شیشه‌ای */}
            {ready ? (
            <motion.aside
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="relative rounded-[28px] border border-[#c9a227]/35 bg-[#04231a]/72 p-6 backdrop-blur-xl sm:p-7"
            >
              <div className="absolute inset-x-6 top-0 h-px bg-gradient-to-l from-transparent via-[#e9c766] to-transparent" />

              <div className="flex items-center gap-6">
                <div className="relative shrink-0">
                  <Ring value={rajab.progress} />
                  <div className="absolute inset-0 grid place-items-center">
                    <div className="text-center">
                      <div className="num text-[30px] font-extrabold leading-none text-[#f7f2e8]">
                        {rajab.status === "active" ? fa(rajab.currentDay) : "—"}
                      </div>
                      <div className="num mt-1 text-[10px] tracking-wider text-[#c9a227]">
                        از {fa(rajab.totalDays)}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-bold tracking-[0.24em] text-[#c9a227]">
                    روز فعلی ماه رجب
                  </div>
                  <div className="mt-1.5 text-[19px] font-extrabold text-[#f7f2e8]">
                    {dayLabel}
                  </div>
                  <div className="mt-1 text-[12.5px] text-[#a9bdb4]">
                    {formatJalali(now)} • {formatHijri(now)}
                  </div>
                </div>
              </div>

              <div className="mt-6 h-px bg-[#efe6d5]/14" />

              <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-5">
                {[
                  { k: "روزهای سپری‌شده", v: fa(Math.max(rajab.elapsed, 0)), u: "روز" },
                  { k: "روزهای باقی‌مانده", v: fa(rajab.remaining), u: "روز" },
                  { k: "پیشرفت کلی برنامه", v: pctOverall.replace("٪", ""), u: "٪" },
                  { k: "روزهای کامل", v: fa(data.fullDays), u: "روز" },
                ].map((s) => (
                  <div key={s.k}>
                    <dt className="text-[11.5px] text-[#a9bdb4]">{s.k}</dt>
                    <dd className="num mt-1 flex items-baseline gap-1 text-[27px] font-extrabold leading-none text-[#f7f2e8]">
                      {s.v}
                      <span className="text-[11px] font-medium text-[#c9a227]">
                        {s.u}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-6">
                <div className="mb-2 flex items-center justify-between text-[11.5px] text-[#a9bdb4]">
                  <span>پیشرفت تا امروز</span>
                  <span className="num font-bold text-[#e9c766]">
                    {pctToToday}
                  </span>
                </div>
                <Bar value={data.toToday} tone="gold" height={7} />
              </div>

              <div className="mt-5 rounded-2xl border border-[#c9a227]/30 bg-[#c9a227]/8 px-4 py-3">
                <p className="font-arabic text-right text-[15px] leading-8 text-[#f2dd9b]">
                  {HADITHS[0].text}
                </p>
                <p className="mt-1.5 text-[11px] text-[#a9bdb4]">
                  {HADITHS[0].source}
                </p>
              </div>
            </motion.aside>
            ) : (
              <Skeleton className="h-[440px] rounded-[28px] bg-[#efe6d5]/10" />
            )}
          </div>
        </div>
      </section>

      {/* ================= بند آمار ================= */}
      <section className="relative z-10 mx-auto -mt-10 max-w-[1280px] px-4 sm:px-6">
        <Reveal>
          <div className="glass grid grid-cols-2 gap-px overflow-hidden rounded-3xl shadow-[0_30px_60px_-45px_rgba(7,59,44,0.8)] lg:grid-cols-4">
            {[
              {
                k: "ذکرهای امروز انجام‌شده",
                v: `${fa(data.summary.completed)} از ${fa(store.dhikrs.length)}`,
              },
              { k: "مجموع ذکرهای ثبت‌شده", v: fa(data.totalDone) },
              {
                k: "پیشرفت امروز",
                v: `${fa(Math.round(data.summary.pct * 100))} ٪`,
              },
              { k: "روزهای ثبت‌شده", v: fa(data.daysRecorded) },
            ].map((s, i) => (
              <div
                key={s.k}
                className={`bg-[var(--panel)] px-5 py-6 ${
                  i < 3 ? "lg:border-l lg:border-[var(--line)]" : ""
                }`}
              >
                <div className="text-[11.5px] leading-5 text-[var(--fg-2)]">
                  {s.k}
                </div>
                <div className="num mt-2 text-[clamp(1.4rem,3vw,2rem)] font-extrabold leading-none">
                  {s.v}
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ================= برنامهٔ ویژهٔ من ================= */}
      <section className="mx-auto mt-24 max-w-[1280px] px-4 sm:px-6">
        <SectionHead
          eyebrow="RAJAB PROGRAM"
          title="برنامهٔ ویژهٔ من در ماه رجب"
          desc="پنج ذکر اصلی، جمعاً ۱۸۶ مرتبه در روز و حدود ۱۰ دقیقه زمان تقریبی. هر ذکر شمارندهٔ مستقل خودش را دارد و پس از پایان روز، شمارش روز جدید از نو آغاز می‌شود — بدون آنکه اطلاعات روزهای گذشته پاک شود."
        />

        <div className="mt-9 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          {/* جدول پنج ذکر */}
          <Reveal className="overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--panel)]">
            <div className="border-b border-[var(--line)] bg-[#0e5c46]/[0.06] px-5 py-3.5 text-[12.5px] font-bold text-[var(--fg-2)]">
              فهرست ذکرهای برنامهٔ روزانه
            </div>
            <ul>
              {store.dhikrs.map((d, i) => {
                const p = dhikrProgress(d, data.todayCounts);
                return (
                  <li
                    key={d.id}
                    className="flex items-center gap-4 border-b border-[var(--line)] px-5 py-4 last:border-0"
                  >
                    <span className="num w-7 shrink-0 text-[13px] font-extrabold text-[#c9a227]">
                      {fa(String(i + 1).padStart(2, "0"))}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[14.5px] font-bold">
                        {d.name}
                      </div>
                      <div className="mt-0.5 text-[11.5px] text-[var(--fg-2)]">
                        {fa(d.daily)} مرتبه در روز • کل ماه {fa(d.totalMonth)} •
                        حدود {fa(d.minutes)} دقیقه
                      </div>
                    </div>
                    <span
                      className={`num shrink-0 rounded-full border px-2.5 py-1 text-[11px] ${
                        p.complete
                          ? "border-[#1e8b6a] bg-[#1e8b6a]/12 font-bold text-[#1e8b6a]"
                          : "border-[var(--line)] text-[var(--fg-2)]"
                      }`}
                    >
                      {fa(p.done)}/{fa(d.daily)}
                    </span>
                  </li>
                );
              })}
            </ul>
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0e5c46]/[0.06] px-5 py-4">
              <div className="text-[13px] text-[var(--fg-2)]">
                مجموع برنامهٔ روزانه:{" "}
                <b className="num text-[var(--fg)]">
                  {fa(data.dailyTarget)} مرتبه
                </b>{" "}
                • زمان تقریبی{" "}
                <b className="num text-[var(--fg)]">
                  {fa(store.dhikrs.reduce((a, d) => a + d.minutes, 0))} دقیقه
                </b>{" "}
                • {fa(store.dhikrs.length)} ذکر
              </div>
              <Link
                href="/roozane"
                className="flex items-center gap-1.5 rounded-full bg-[#0e5c46] px-5 py-2.5 text-[13.5px] font-bold text-[#f7f2e8] transition-colors hover:bg-[#146b51]"
              >
                ورود به ذکرشمار <ArrowLeft size={15} />
              </Link>
            </div>
          </Reveal>

          {/* کارت ویژه */}
          <Reveal delay={0.12}>
            <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-[#073b2c] via-[#0b2a22] to-[#04231a] p-7 text-[#efe6d5]">
              <div className="tile-pattern pointer-events-none absolute inset-0 opacity-[0.12]" />
              <div className="relative">
                <Sparkles size={20} className="text-[#e9c766]" />
                <h3 className="mt-4 text-[clamp(1.35rem,3vw,1.75rem)] font-extrabold leading-snug">
                  ۱۰ دقیقه در روز،
                  <br />
                  یک قرار عاشقانه با خدا
                </h3>
                <p className="mt-3 text-[13.5px] leading-7 text-[#a9bdb4]">
                  زمان‌ها تخمینی‌اند و برای کمک به برنامه‌ریزی شماست، نه حد
                  قطعی. مهم‌تر از زمان، استمرار است.
                </p>
              </div>
              <div className="relative mt-6 grid grid-cols-2 gap-4">
                <div className="rounded-2xl border border-[#efe6d5]/15 bg-[#efe6d5]/[0.05] p-4">
                  <div className="text-[11px] text-[#a9bdb4]">
                    مجموع زمان تقریبی
                  </div>
                  <div className="num mt-1 text-[26px] font-extrabold text-[#e9c766]">
                    {fa(store.dhikrs.reduce((a, d) => a + d.minutes, 0))} دقیقه
                  </div>
                </div>
                <div className="rounded-2xl border border-[#efe6d5]/15 bg-[#efe6d5]/[0.05] p-4">
                  <div className="text-[11px] text-[#a9bdb4]">
                    تعداد کل اذکار روزانه
                  </div>
                  <div className="num mt-1 text-[26px] font-extrabold text-[#e9c766]">
                    {fa(data.dailyTarget)} مرتبه
                  </div>
                </div>
              </div>
              <div className="relative mt-5">
                <div className="mb-2 flex justify-between text-[11.5px] text-[#a9bdb4]">
                  <span>پیشرفت کل برنامهٔ ماه</span>
                  <span className="num font-bold text-[#e9c766]">
                    {pctOverall}
                  </span>
                </div>
                <Bar value={data.overall} tone="gold" height={8} />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ================= احادیث ================= */}
      <section className="relative mt-24 overflow-hidden">
        <div className="relative">
          <img
            src="images/shrine-carpets.jpg"
            alt="صحن و کاشی‌کاری مسجد تاریخی"
            className="h-[420px] w-full object-cover"
            loading="lazy"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to bottom, rgba(4,35,26,0.92), rgba(4,35,26,0.78) 45%, rgba(4,35,26,0.96))",
            }}
          />
          <div className="absolute inset-0 flex items-center">
            <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6">
              <Reveal>
                <div className="max-w-2xl">
                  <span className="text-[11px] font-bold tracking-[0.3em] text-[#e9c766]">
                    ذکر روز
                  </span>
                  <p className="mt-4 font-arabic text-right text-[clamp(1.4rem,4vw,2.4rem)] leading-[2] text-[#f7f2e8]">
                    {HADITHS[0].text}
                  </p>
                  <Islimi className="mt-5 h-7 w-40" />
                  <p className="mt-3 text-[13px] text-[#c9d9d2]">
                    {HADITHS[0].source}
                  </p>
                </div>
              </Reveal>
            </div>
          </div>
        </div>

        {/* شبکهٔ احادیث */}
        <div className="mx-auto -mt-16 max-w-[1280px] px-4 pb-4 sm:px-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {HADITHS.slice(1, 5).map((h, i) => (
              <Reveal key={h.source + i} delay={i * 0.08}>
                <figure className="glass h-full rounded-2xl p-5 transition-all duration-500 hover:-translate-y-1 hover:border-[#c9a227]/50">
                  <span className="num text-[11px] font-bold text-[#c9a227]">
                    {fa(String(i + 1).padStart(2, "0"))}
                  </span>
                  <blockquote className="mt-3 text-[14px] leading-8">
                    {h.source.includes("قرآن") ? (
                      <span className="font-arabic text-[17px] leading-9">
                        {h.text}
                      </span>
                    ) : (
                      h.text
                    )}
                  </blockquote>
                  <figcaption className="mt-3 border-t border-dashed border-[var(--line)] pt-3 text-[11.5px] text-[var(--fg-2)]">
                    {h.source}
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================= حرم‌ها ================= */}
      <section className="mx-auto mt-20 max-w-[1280px] px-4 sm:px-6">
        <SectionHead
          eyebrow="SHRINES"
          title="خانه‌های خدا روی زمین"
          desc="سه حرمت اهل‌بیت(ع) که نام‌شان با ماه رجب گره خورده است."
        />
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            {
              src: "images/najaf-hero.jpg",
              t: "حرم امیرالمؤمنین علی(ع)",
              s: "نجف اشرف",
            },
            {
              src: "images/karbala.jpg",
              t: "حرم امام حسین(ع)",
              s: "کربلای معلّی",
            },
            {
              src: "images/mashhad.jpg",
              t: "حرم امام رضا(ع)",
              s: "مشهد مقدس",
            },
          ].map((x, i) => (
            <Reveal key={x.t} delay={i * 0.1}>
              <figure className="group relative overflow-hidden rounded-3xl border border-[var(--line)]">
                <img
                  src={x.src}
                  alt={x.t}
                  loading="lazy"
                  className="h-[300px] w-full object-cover transition-transform duration-[1.4s] ease-out group-hover:scale-[1.07]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#04231a] via-[#04231a]/25 to-transparent" />
                <figcaption className="absolute inset-x-0 bottom-0 p-5">
                  <div className="text-[11px] tracking-[0.2em] text-[#e9c766]">
                    {x.s}
                  </div>
                  <div className="mt-1 text-[16px] font-extrabold text-[#f7f2e8]">
                    {x.t}
                  </div>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
