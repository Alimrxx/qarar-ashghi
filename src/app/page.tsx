"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  BookOpen,
  Compass,
  Download,
  HeartHandshake,
  Radio,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { useStore, daySummary, dhikrProgress } from "@/lib/store";
import {
  fa,
  formatGregorian,
  formatHijri,
  formatJalali,
  fromKey,
  getRajabWindow,
} from "@/lib/dates";
import { HADITHS } from "@/lib/content";
import { IMAM_ALI_SAYINGS } from "@/lib/special";
import { Bar, Islimi, Reveal, SectionHead, Skeleton } from "@/components/ui";
import { HeroClockCard } from "@/components/live-clock";

/** نشان ذوالفقار — شمایلِ تیغِ دوشاخ */
function Zulfiqar({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path
        d="M16 1.5 L19.4 10.5 L17.4 13.4 L19.4 16.3 L16 25 L12.6 16.3 L14.6 13.4 L12.6 10.5 Z"
        fill="currentColor"
        opacity="0.92"
      />
      <path
        d="M9.5 25.6 H22.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M16 25.6 V30.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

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
  const { store, ready, today } = useStore();
  const hijriOffset = store.settings.rajab.hijriOffset ?? 0;

  const data = useMemo(() => {
    const now = fromKey(today);
    const rajab = getRajabWindow(now, store.settings.rajab);
    const dhikrs = store.dhikrs;

    // مجموع انجام‌شده در همهٔ روزهای ثبت‌شده
    let totalDone = 0;
    let fullDays = 0;
    let activeDays = 0;
    const allDays = Object.values(store.days);
    allDays.forEach((rec) => {
      let sum = 0;
      let allComplete = true;
      dhikrs.forEach((d) => {
        const c = rec.counts[d.id] ?? 0;
        sum += c;
        if (d.daily > 0 && c < d.daily) allComplete = false;
      });
      if (sum > 0) activeDays += 1;
      totalDone += sum;
      if (allComplete && dhikrs.length > 0) fullDays += 1;
    });

    const dailyTarget = dhikrs.reduce((a, d) => a + d.daily, 0);
    const monthTarget = dailyTarget * rajab.totalDays;
    const overall = monthTarget > 0 ? Math.min(totalDone / monthTarget, 1) : 0;
    const daysUpToToday = Math.max(
      rajab.status === "active" ? rajab.currentDay : rajab.elapsed,
      1
    );
    const toToday =
      dailyTarget * daysUpToToday > 0
        ? Math.min(totalDone / (dailyTarget * daysUpToToday), 1)
        : 0;

    const todayCounts = store.days[today]?.counts ?? {};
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
      daysRecorded: activeDays,
    };
  }, [store, today]);

  const { rajab, now } = data;
  const pctOverall = ready ? `${fa(Math.round(data.overall * 100))}٪` : "—";
  const pctToToday = ready ? `${fa(Math.round(data.toToday * 100))}٪` : "—";

  /* هر بار که کاربر وارد سایت شود، سخنی تازه از امیرالمؤمنین(ع) */
  const [sayIdx, setSayIdx] = useState(0);
  useEffect(() => {
    setSayIdx(Math.floor(Math.random() * IMAM_ALI_SAYINGS.length));
  }, []);
  const saying = IMAM_ALI_SAYINGS[sayIdx];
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
          src="/images/najaf-hero.jpg"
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
        <div className="grain pointer-events-none absolute inset-0 opacity-40" />

        <div className="relative mx-auto max-w-[1280px] px-4 pb-24 pt-16 sm:px-6 sm:pt-20 lg:pb-28 lg:pt-24">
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

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
              >
                <HeroClockCard />
              </motion.div>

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
                  href="/zekrhaye-khas"
                  className="flex items-center gap-2 rounded-full border border-[#c9a227]/60 px-7 py-3.5 text-[15px] font-bold text-[#e9c766] backdrop-blur-sm transition-all duration-300 hover:bg-[#c9a227]/15"
                >
                  <Sparkles size={16} />
                  ذکرهای خاص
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
                  <div className="mt-1 text-[12.5px] leading-6 text-[#a9bdb4]">
                    {formatJalali(now, true)}
                  </div>
                  <div className="text-[12px] text-[#e9c766]">
                    {formatHijri(now, hijriOffset)} •{" "}
                    <span className="text-[#9fb5ab]">{formatGregorian(now)}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 h-px bg-[#efe6d5]/14" />

              <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-5">
                {[
                  {
                    k: "روزهای سپری‌شده",
                    v: fa(Math.max(rajab.elapsed, 0)),
                    u: "روز",
                    h: rajab.status === "active" ? "روز کاملِ گذشته" : undefined,
                  },
                  {
                    k: "روزهای باقی‌مانده",
                    v: fa(rajab.remaining),
                    u: "روز",
                    h:
                      rajab.status === "active"
                        ? `با احتساب امروز (${fa(rajab.remainingAfterToday)} پس از امروز)`
                        : undefined,
                  },
                  {
                    k: "پیشرفت کلی برنامه",
                    v: pctOverall.replace("٪", ""),
                    u: "٪",
                    h: `از کل ${fa(rajab.totalDays)} روز ماه`,
                  },
                  {
                    k: "روزهای کامل",
                    v: fa(data.fullDays),
                    u: "روز",
                    h: `تکمیل هر ${fa(store.dhikrs.length)} ذکر`,
                  },
                ].map((s) => (
                  <div key={s.k}>
                    <dt className="text-[11.5px] text-[#a9bdb4]">{s.k}</dt>
                    <dd className="num mt-1 flex items-baseline gap-1 text-[27px] font-extrabold leading-none text-[#f7f2e8]">
                      {s.v}
                      <span className="text-[11px] font-medium text-[#c9a227]">
                        {s.u}
                      </span>
                    </dd>
                    {s.h && (
                      <div className="num mt-1 text-[10px] text-[#7d918a]">
                        {s.h}
                      </div>
                    )}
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

          {/* ===== سخن امیرالمؤمنین علی(ع) — هر بار یک سخن تازه ===== */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="mt-12"
          >
            <div className="relative overflow-hidden rounded-3xl border border-[#c9a227]/40 bg-[#04231a]/60 px-5 py-5 backdrop-blur-md sm:px-8 sm:py-6">
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-[#e9c766]/70 to-transparent" />
              <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
                <div className="flex shrink-0 items-center gap-3 lg:w-[190px] lg:flex-col lg:items-start">
                  <Zulfiqar className="h-9 w-9 text-[#e9c766]" />
                  <div>
                    <div className="text-[11px] font-bold leading-5 tracking-[0.16em] text-[#e9c766]">
                      سخن امیرالمؤمنین علی(ع)
                    </div>
                    <div className="num mt-1 text-[11px] text-[#a9bdb4]">
                      هر بار، سخنی تازه — {fa(sayIdx + 1)} از{" "}
                      {fa(IMAM_ALI_SAYINGS.length)}
                    </div>
                  </div>
                </div>

                <div className="h-px w-full shrink-0 bg-[#efe6d5]/12 lg:h-auto lg:w-px" />

                <div className="min-w-0 flex-1">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={sayIdx}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{
                        duration: 0.45,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                    >
                      <p
                        dir="rtl"
                        lang="ar"
                        className="font-arabic text-right text-[clamp(1.15rem,3vw,1.75rem)] leading-[2.2] text-[#f7f2e8]"
                      >
                        {saying.ar}
                      </p>
                      <p className="mt-3 text-[13.5px] leading-8 text-[#cfe0d8]">
                        {saying.fa}
                      </p>
                      <p className="mt-2 text-[11.5px] font-bold text-[#c9a227]">
                        {saying.source}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="flex shrink-0 items-center gap-3 lg:flex-col lg:items-stretch">
                  <button
                    type="button"
                    onClick={() =>
                      setSayIdx((i) => (i + 1) % IMAM_ALI_SAYINGS.length)
                    }
                    className="flex items-center justify-center gap-2 rounded-full border border-[#c9a227]/60 px-5 py-2.5 text-[13px] font-bold text-[#e9c766] transition-all duration-300 hover:bg-[#c9a227]/15"
                  >
                    <RefreshCw size={14} /> سخنی دیگر
                  </button>
                  <Link
                    href="/zekrhaye-khas"
                    className="flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[13px] text-[#a9bdb4] transition-colors hover:text-[#f7f2e8]"
                  >
                    همهٔ سخنان <ArrowLeft size={14} />
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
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

      {/* ================= ذکر روز و احادیث ================= */}
      <section className="mx-auto mt-24 max-w-[1280px] px-4 sm:px-6">
        {/* بنر ذکر روز — ارتفاع متناسب با محتوا و کاملاً جدا از کارت‌های پایین */}
        <div className="relative isolate overflow-hidden rounded-3xl border border-[#c9a227]/35 bg-[#04231a] px-6 py-10 sm:px-10 sm:py-12">
          <img
            src="/images/shrine-carpets.jpg"
            alt="صحن و کاشی‌کاری مسجد تاریخی"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
            loading="lazy"
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(to left, rgba(4,35,26,0.92) 0%, rgba(4,35,26,0.8) 55%, rgba(4,35,26,0.68) 100%)",
            }}
          />
          <div className="relative z-10 max-w-2xl">
            <Reveal>
              <span className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.25em] text-[#e9c766]">
                <span className="h-px w-7 bg-[#c9a227]" />
                ذکر روز
              </span>
              <p
                dir="rtl"
                lang="ar"
                className="mt-3 font-arabic text-right text-[clamp(1.35rem,3.4vw,2.2rem)] leading-[2] text-[#f7f2e8]"
              >
                {HADITHS[0].text}
              </p>
              <Islimi className="mt-4 h-6 w-36" />
              <p className="mt-2.5 text-[12.5px] text-[#c9d9d2]">
                {HADITHS[0].source}
              </p>
            </Reveal>
          </div>
        </div>

        {/* شبکهٔ احادیث — با فاصلهٔ تمیز و بدون هم‌پوشانی با عکس بالا */}
        <div className="relative z-10 mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HADITHS.slice(1, 5).map((h, i) => (
            <Reveal key={h.source + i} delay={i * 0.08}>
              <figure className="flex h-full flex-col rounded-2xl border border-[var(--line)] bg-[var(--panel-solid)] p-5 shadow-[0_12px_30px_-24px_rgba(7,59,44,0.45)] transition-all duration-500 hover:-translate-y-1 hover:border-[#c9a227]/55">
                <span className="num text-[11px] font-bold text-[#c9a227]">
                  {fa(String(i + 1).padStart(2, "0"))}
                </span>
                <blockquote
                  dir="rtl"
                  lang="ar"
                  className="mt-3 flex-1 font-arabic text-[17px] leading-9 text-[var(--fg)]"
                >
                  {h.text}
                </blockquote>
                <figcaption className="mt-3 border-t border-dashed border-[var(--line)] pt-3 text-[11.5px] text-[var(--fg-2)]">
                  {h.source}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ================= بخش‌های ویژه: زیارت آنلاین، پخش زنده، ذکرهای دلخواه و داستان‌ها ================= */}
      <section className="mx-auto mt-20 max-w-[1280px] px-4 sm:px-6">
        <div className="grid gap-5 md:grid-cols-2">
          <Reveal>
            <Link
              href="/ziyarat-online"
              className="group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-[#c9a227]/40 bg-gradient-to-bl from-[#073b2c] to-[#04231a] p-6 text-[#efe6d5] transition-all duration-500 hover:-translate-y-1 hover:border-[#e9c766] sm:p-7"
            >
              <img
                src="/images/najaf-hero.jpg"
                alt="زیارت آنلاین حرم امام علی (ع)"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-22 transition-transform duration-700 group-hover:scale-105"
                loading="lazy"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-l from-[#04231a]/92 via-[#04231a]/78 to-[#04231a]/55" />
              <div className="relative">
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#e9c766]/40 bg-[#c9a227]/15 text-[#e9c766]">
                    <Compass size={20} />
                  </div>
                  <span className="rounded-full border border-[#6fbfa4]/40 bg-[#1e8b6a]/20 px-3 py-0.5 text-[10.5px] font-bold text-[#6fbfa4]">
                    تور مجازی ۳۶۰°
                  </span>
                </div>
                <h3 className="mt-4 text-[19px] font-extrabold text-[#f7f2e8]">
                  زیارت آنلاین — حرم امام علی (ع) و امام رضا (ع)
                </h3>
                <p className="mt-2 text-[13.5px] leading-7 text-[#c2d4cc]">
                  بدون خروج از سایت، مستقیماً داخل برنامه در صحن و بارگاه مطهر
                  امیرالمؤمنین (ع) در نجف اشرف و حرم امام رضا (ع) در مشهد مقدس
                  قدم بزنید و زیارت‌نامهٔ هر حرم را همراه آن بخوانید.
                </p>
              </div>
              <div className="relative mt-5 inline-flex items-center gap-1.5 text-[13.5px] font-bold text-[#e9c766]">
                ورود به زیارت آنلاین
                <ArrowLeft
                  size={15}
                  className="transition-transform duration-300 group-hover:-translate-x-1"
                />
              </div>
            </Link>
          </Reveal>

          <Reveal delay={0.06}>
            <Link
              href="/pakhsh-zende"
              className="group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-[#c9a227]/40 bg-gradient-to-bl from-[#0b2a22] to-[#04231a] p-6 text-[#efe6d5] transition-all duration-500 hover:-translate-y-1 hover:border-[#e9c766] sm:p-7"
            >
              <img
                src="/images/karbala.jpg"
                alt="پخش زنده حرم‌های مطهر"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-22 transition-transform duration-700 group-hover:scale-105"
                loading="lazy"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-l from-[#04231a]/92 via-[#04231a]/78 to-[#04231a]/55" />
              <div className="relative">
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#e9c766]/40 bg-[#c9a227]/15 text-[#e9c766]">
                    <Radio size={20} />
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ef4444]/45 bg-[#ef4444]/18 px-3 py-0.5 text-[10.5px] font-bold text-[#fecaca]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#ef4444]" />
                    ۹ حرم • زنده
                  </span>
                </div>
                <h3 className="mt-4 text-[19px] font-extrabold text-[#f7f2e8]">
                  پخش زندهٔ حرم‌های مطهر
                </h3>
                <p className="mt-2 text-[13.5px] leading-7 text-[#c2d4cc]">
                  تماشای زندهٔ حرم امام علی، امام حسین، امام رضا، کاظمین، سامرا،
                  حضرت عباس، حضرت معصومه، مکه و مدینه در داخل خود برنامه همراه
                  با سلام و زیارت کوتاه.
                </p>
              </div>
              <div className="relative mt-5 inline-flex items-center gap-1.5 text-[13.5px] font-bold text-[#e9c766]">
                تماشای پخش زنده
                <ArrowLeft
                  size={15}
                  className="transition-transform duration-300 group-hover:-translate-x-1"
                />
              </div>
            </Link>
          </Reveal>

          <Reveal delay={0.1}>
            <Link
              href="/zekrhaye-delkhah"
              className="group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-[#c9a227]/35 bg-[var(--panel-solid)] p-6 transition-all duration-500 hover:-translate-y-1 hover:border-[#c9a227] sm:p-7"
            >
              <div className="tile-pattern pointer-events-none absolute inset-0 opacity-[0.06]" />
              <div className="relative">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#c9a227]/40 bg-[#c9a227]/12 text-[#8a6e1c] dark:text-[#e9c766]">
                  <HeartHandshake size={20} />
                </div>
                <h3 className="mt-4 text-[19px] font-extrabold">
                  ذکرهای دلخواه و چله‌های شخصی
                </h3>
                <p className="mt-2 text-[13.5px] leading-7 text-[var(--fg-2)]">
                  هر ذکری که دوست دارید با تعداد و روزهای دلخواه اضافه کنید، یا
                  از میان ۱۴ ذکر آماده (صلوات، ذکر یونسیه، تسبیحات حضرت زهرا و…)
                  تنها با یک کلیک انتخاب کنید.
                </p>
              </div>
              <div className="relative mt-5 inline-flex items-center gap-1.5 text-[13.5px] font-bold text-[#0e5c46] dark:text-[#e9c766]">
                ورود به ذکرهای دلخواه
                <ArrowLeft
                  size={15}
                  className="transition-transform duration-300 group-hover:-translate-x-1"
                />
              </div>
            </Link>
          </Reveal>

          <Reveal delay={0.08}>
            <Link
              href="/dastanha"
              className="group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-[#c9a227]/35 bg-gradient-to-bl from-[#073b2c] to-[#04231a] p-6 text-[#efe6d5] transition-all duration-500 hover:-translate-y-1 hover:border-[#e9c766] sm:p-7"
            >
              <img
                src="/images/mashhad.jpg"
                alt="حرم مطهر امام رضا (ع)"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 transition-transform duration-700 group-hover:scale-105"
                loading="lazy"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-l from-[#04231a]/92 via-[#04231a]/78 to-[#04231a]/55" />
              <div className="relative">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#e9c766]/40 bg-[#c9a227]/15 text-[#e9c766]">
                  <BookOpen size={20} />
                </div>
                <h3 className="mt-4 text-[19px] font-extrabold text-[#f7f2e8]">
                  داستان‌ها و روایات اهل‌بیت (ع)
                </h3>
                <p className="mt-2 text-[13.5px] leading-7 text-[#c2d4cc]">
                  مجموعه‌ای خواندنی و مستند از داستان‌ها و روایت‌های امام علی
                  (ع)، امام رضا (ع)، پیامبر اکرم (ص) و دیگر امامان همراه با
                  منبع و امکان نشان‌کردن.
                </p>
              </div>
              <div className="relative mt-5 inline-flex items-center gap-1.5 text-[13.5px] font-bold text-[#e9c766]">
                مطالعهٔ داستان‌ها و روایات
                <ArrowLeft
                  size={15}
                  className="transition-transform duration-300 group-hover:-translate-x-1"
                />
              </div>
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ================= حرم‌ها ================= */}
      <section className="mx-auto mt-20 max-w-[1280px] px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHead
            eyebrow="SHRINES"
            title="خانه‌های خدا روی زمین"
            desc="سه حرم مطهر اهل‌بیت(ع) که نام‌شان با ماه رجب گره خورده است."
          />
          <a
            href="/api/download-images"
            download="qarar-ashghi-images.zip"
            className="inline-flex items-center gap-2 rounded-full border border-[#c9a227]/55 bg-[#c9a227]/10 px-5 py-2.5 text-[13px] font-bold text-[#8a6e1c] transition-all hover:-translate-y-0.5 hover:bg-[#c9a227]/20 dark:text-[#e9c766]"
          >
            <Download size={15} />
            دانلود همهٔ تصاویر برنامه (ZIP)
          </a>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            {
              src: "/images/najaf-hero.jpg",
              t: "حرم امیرالمؤمنین علی(ع)",
              s: "نجف اشرف",
            },
            {
              src: "/images/karbala.jpg",
              t: "حرم امام حسین(ع)",
              s: "کربلای معلّی",
            },
            {
              src: "/images/mashhad.jpg",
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
