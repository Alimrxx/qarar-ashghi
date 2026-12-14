"use client";

/* بخش «زیارت آنلاین» — اجرای مستقیم تورهای مجازی ۳۶۰ درجهٔ حرم امام علی (ع) و حرم امام رضا (ع) در داخل خود برنامه */

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Compass,
  ExternalLink,
  Eye,
  Heart,
  Loader2,
  Maximize2,
  Minimize2,
  Move,
  Radio,
  RefreshCw,
  Sparkles,
  ZoomIn,
} from "lucide-react";
import { useStore } from "@/lib/store";
import {
  VIRTUAL_TOURS,
  getVirtualTour,
  tourIdFromParam,
  type VirtualTour,
  type VirtualTourId,
  type ZiyaratText,
} from "@/lib/live-shrines";
import { fa, formatHijri, formatJalali, fromKey } from "@/lib/dates";
import { Islimi, Reveal, SectionHead } from "@/components/ui";
import { PageClockBadge } from "@/components/live-clock";

const ZIYARAT_STORAGE_KEY = "qarar-ashghi:ziyarat-v2";
const LEGACY_ZIYARAT_STORAGE_KEY = "qarar-ashghi:ziyarat-v1";

type ZiyaratLog = {
  /** برای هر تور: تاریخ‌هایی که زیارت ثبت شده است */
  visits: Record<string, Record<string, boolean>>;
  /** شمار صلوات هدیه برای هر تور */
  salawat: Record<string, number>;
};

const emptyLog = (): ZiyaratLog => ({ visits: {}, salawat: {} });

function sanitizeLog(raw: unknown): ZiyaratLog {
  const out = emptyLog();
  if (!raw || typeof raw !== "object") return out;
  const obj = raw as Partial<ZiyaratLog> & {
    visitedDays?: Record<string, boolean>;
    salawat?: unknown;
  };

  if (obj.visits && typeof obj.visits === "object") {
    for (const [tourId, days] of Object.entries(obj.visits)) {
      if (days && typeof days === "object") {
        out.visits[tourId] = Object.fromEntries(
          Object.entries(days)
            .filter(([, v]) => typeof v === "boolean")
            .map(([k, v]) => [k, Boolean(v)])
        );
      }
    }
  }
  if (obj.salawat && typeof obj.salawat === "object") {
    for (const [tourId, n] of Object.entries(
      obj.salawat as Record<string, unknown>
    )) {
      if (typeof n === "number" && n >= 0) out.salawat[tourId] = Math.floor(n);
    }
  }

  // مهاجرت از نسخهٔ قبلی (فقط حرم امام علی ع)
  if (obj.visitedDays && typeof obj.visitedDays === "object") {
    out.visits.najaf = { ...(out.visits.najaf ?? {}), ...obj.visitedDays };
  }
  if (typeof obj.salawat === "number" && obj.salawat >= 0) {
    out.salawat.najaf = Math.max(out.salawat.najaf ?? 0, Math.floor(obj.salawat));
  }
  return out;
}

function TourFrame({
  tour,
  onReload,
}: {
  tour: VirtualTour;
  onReload: () => void;
}) {
  const [loaded, setLoaded] = useState(false);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const slowTimer = window.setTimeout(() => setSlow(true), 10_000);
    return () => window.clearTimeout(slowTimer);
  }, []);

  return (
    <div className="relative h-full w-full bg-[#020f0b]">
      {!loaded && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#04231a]/88 p-6 text-center">
          <img
            src={tour.image}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-28"
          />
          <div className="relative flex max-w-md flex-col items-center">
            <div className="grid h-14 w-14 place-items-center rounded-2xl border border-[#e9c766]/45 bg-[#04231a]/75 backdrop-blur-md">
              <Loader2 size={28} className="animate-spin text-[#e9c766]" />
            </div>
            <p className="mt-4 text-[15px] font-extrabold text-[#f7f2e8]">
              در حال بارگذاری {tour.heading} (ع)…
            </p>
            <p className="mt-1.5 text-[12px] leading-6 text-[#c2d4cc]">
              تور مجازی ۳۶۰ درجه مستقیماً داخل همین صفحه در حال اجراست؛ لطفاً
              چند لحظه شکیبا باشید.
            </p>
            {slow && (
              <div className="mt-4 space-y-2.5 rounded-2xl border border-[#c9a227]/40 bg-[#04231a]/85 p-3.5 text-[11.5px] leading-6 text-[#d5e3dc]">
                <p>{tour.note}</p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={onReload}
                    className="inline-flex items-center gap-1 rounded-full bg-[#c9a227] px-3.5 py-1.5 text-[11.5px] font-extrabold text-[#061710]"
                  >
                    <RefreshCw size={12} /> بارگذاری مجدد
                  </button>
                  <button
                    type="button"
                    onClick={() => setLoaded(true)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#efe6d5]/30 px-3.5 py-1.5 text-[11.5px] font-bold text-[#f7f2e8]"
                  >
                    <Eye size={12} /> نمایش صفحه
                  </button>
                  <a
                    href={tour.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-[#efe6d5]/30 px-3.5 py-1.5 text-[11.5px] font-bold text-[#f7f2e8]"
                  >
                    <ExternalLink size={12} /> باز کردن در صفحهٔ جدید
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <iframe
        src={tour.url}
        title={`${tour.heading} (ع) — تور مجازی ۳۶۰ درجه`}
        onLoad={() => setLoaded(true)}
        allow="fullscreen; accelerometer; gyroscope; autoplay; xr-spatial-tracking"
        allowFullScreen
        referrerPolicy="no-referrer-when-downgrade"
        className="h-full w-full border-0"
      />
    </div>
  );
}

export default function ZiyaratOnlinePage() {
  const { store, ready, today } = useStore();
  const now = fromKey(today);
  const hijriOffset = store.settings.rajab.hijriOffset ?? 0;

  const [tourId, setTourId] = useState<VirtualTourId>("najaf");
  const [reloadKey, setReloadKey] = useState(0);
  const [tall, setTall] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [sideText, setSideText] = useState(false);
  const [textIndex, setTextIndex] = useState(0);
  const [showTranslation, setShowTranslation] = useState(true);
  const [largeFont, setLargeFont] = useState(false);
  const [log, setLog] = useState<ZiyaratLog>(emptyLog);
  const [logReady, setLogReady] = useState(false);

  const viewerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLElement>(null);

  const tour = useMemo(() => getVirtualTour(tourId), [tourId]);
  const texts = tour.texts;
  const currentText: ZiyaratText = texts[textIndex] ?? texts[0];

  /* انتخاب تور از روی آدرس صفحه (مثل /ziyarat-online?tour=mashhad) */
  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        const sp = new URLSearchParams(window.location.search);
        const fromQuery =
          tourIdFromParam(sp.get("tour")) ?? tourIdFromParam(sp.get("shrine"));
        if (fromQuery) setTourId(fromQuery);
      } catch {
        /* نادیده بگیر */
      }
    }, 0);
    return () => window.clearTimeout(t);
  }, []);

  /* بارگذاری تاریخچهٔ زیارت از حافظهٔ مرورگر */
  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        const raw =
          localStorage.getItem(ZIYARAT_STORAGE_KEY) ??
          localStorage.getItem(LEGACY_ZIYARAT_STORAGE_KEY);
        if (raw) setLog(sanitizeLog(JSON.parse(raw)));
      } catch {
        /* نادیده بگیر */
      }
      setLogReady(true);
    }, 0);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!logReady) return;
    try {
      localStorage.setItem(ZIYARAT_STORAGE_KEY, JSON.stringify(log));
    } catch {
      /* حافظه پر است */
    }
  }, [log, logReady]);

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) setExpanded(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && expanded) setExpanded(false);
    };
    document.addEventListener("fullscreenchange", onFsChange);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("fullscreenchange", onFsChange);
      window.removeEventListener("keydown", onKey);
    };
  }, [expanded]);

  useEffect(() => {
    if (!expanded) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [expanded]);

  const toggleFullscreen = async () => {
    const el = viewerRef.current;
    if (expanded) {
      if (document.fullscreenElement) {
        try {
          await document.exitFullscreen();
        } catch {
          /* نادیده بگیر */
        }
      }
      setExpanded(false);
      return;
    }
    setExpanded(true);
    if (el && typeof el.requestFullscreen === "function") {
      try {
        await el.requestFullscreen();
      } catch {
        /* حالت تمام‌صفحهٔ داخل برنامه فعال می‌ماند */
      }
    }
  };

  const selectTour = (id: VirtualTourId) => {
    if (id === tourId) return;
    setTourId(id);
    setTextIndex(0);
    setReloadKey((k) => k + 1);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("tour", id);
      window.history.replaceState({}, "", url.toString());
    } catch {
      /* نادیده بگیر */
    }
  };

  const tourVisits = log.visits[tour.id] ?? {};
  const tourSalawat = log.salawat[tour.id] ?? 0;
  const visitedToday = !!tourVisits[today];
  const totalVisits = Object.values(tourVisits).filter(Boolean).length;

  const toggleVisitToday = () => {
    setLog((prev) => {
      const perTour = { ...(prev.visits[tour.id] ?? {}) };
      perTour[today] = !perTour[today];
      return { ...prev, visits: { ...prev.visits, [tour.id]: perTour } };
    });
  };

  const addSalawat = () => {
    setLog((prev) => ({
      ...prev,
      salawat: { ...prev.salawat, [tour.id]: (prev.salawat[tour.id] ?? 0) + 1 },
    }));
  };

  const liveHref =
    tour.id === "mashhad"
      ? "/pakhsh-zende?shrine=imam-reza"
      : "/pakhsh-zende?shrine=imam-ali";

  return (
    <div className="mx-auto max-w-[1320px] px-4 pb-24 pt-8 sm:px-6 sm:pt-10">
      {/* ===== سربرگ ===== */}
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-bl from-[#073b2c] via-[#0b2a22] to-[#04231a] px-6 py-8 text-[#efe6d5] sm:px-9 sm:py-10">
        <img
          src={tour.image}
          alt={tour.name}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-28 transition-opacity duration-700"
          loading="eager"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(to left, rgba(4,35,26,0.95) 28%, rgba(4,35,26,0.72))",
          }}
        />
        <div className="tile-pattern pointer-events-none absolute inset-0 opacity-[0.1]" />

        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.26em] text-[#e9c766]">
              <Compass size={14} />
              ONLINE ZIYARAT • 360°
            </div>
            <h1 className="mt-3 text-[clamp(2rem,5vw,3.1rem)] font-extrabold leading-tight">
              زیارت آنلاین
            </h1>
            <p className="mt-2.5 text-[14px] leading-8 text-[#c2d4cc]">
              بدون خروج از «قرار عاشقی»، همین‌جا در صحن و سرای ملکوتی{" "}
              <strong className="text-[#f2dd9b]">
                حرم امام علی (ع) در نجف اشرف
              </strong>{" "}
              و{" "}
              <strong className="text-[#f2dd9b]">
                حرم امام رضا (ع) در مشهد مقدس
              </strong>{" "}
              قدم بزنید و زیارت مجازی ۳۶۰ درجه را همراه با متن زیارت‌نامه تجربه
              کنید.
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
                className="num mt-1 text-[13.5px] font-bold text-[#e9c766]"
                suppressHydrationWarning
              >
                {formatHijri(now, hijriOffset)}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ===== انتخاب حرم (دو تور مجازی) ===== */}
      <section className="mt-6 grid gap-4 sm:grid-cols-2">
        {VIRTUAL_TOURS.map((t) => {
          const active = t.id === tourId;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => selectTour(t.id)}
              aria-pressed={active}
              className={`group relative overflow-hidden rounded-3xl border p-5 text-right transition-all duration-300 sm:p-6 ${
                active
                  ? "border-[#c9a227] ring-2 ring-[#c9a227]/60 ring-offset-2 ring-offset-[var(--bg)]"
                  : "border-[var(--line)] hover:-translate-y-0.5 hover:border-[#c9a227]/60"
              }`}
            >
              <img
                src={t.image}
                alt={t.name}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                loading="lazy"
              />
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background: active
                    ? "linear-gradient(to left, rgba(7,59,44,0.94), rgba(4,35,26,0.74))"
                    : "linear-gradient(to left, rgba(4,35,26,0.93), rgba(4,35,26,0.66))",
                }}
              />
              <div className="relative flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[17px] font-extrabold text-[#f7f2e8] sm:text-[19px]">
                      {t.tabLabel}
                    </span>
                    <span className="rounded-full border border-[#6fbfa4]/40 bg-[#1e8b6a]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#6fbfa4]">
                      تور مجازی ۳۶۰°
                    </span>
                  </div>
                  <p className="mt-1 text-[12px] leading-6 text-[#c5d7cf]">
                    {t.subtitle}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-[10.5px] text-[#a9bdb4]">
                    <span className="rounded-full border border-[#efe6d5]/20 bg-[#04231a]/55 px-2.5 py-0.5">
                      {t.city}
                    </span>
                    <span
                      dir="ltr"
                      className="rounded-full border border-[#e9c766]/35 bg-[#04231a]/55 px-2.5 py-0.5 text-[#e9c766]"
                    >
                      {t.sourceLabel}
                    </span>
                  </div>
                </div>
                {active && (
                  <span className="shrink-0 rounded-full bg-[#c9a227] px-2.5 py-1 text-[10.5px] font-extrabold text-[#061710]">
                    انتخاب‌شده
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </section>

      {/* ===== نمایشگر داخلی: زیارت مجازی ===== */}
      <section className="mt-6">
        <div
          className={`grid gap-5 ${
            sideText && !expanded
              ? "xl:grid-cols-[minmax(0,1.65fr)_minmax(0,0.85fr)]"
              : ""
          }`}
        >
          <div
            ref={viewerRef}
            className={
              expanded
                ? "fixed inset-0 z-[60] flex flex-col bg-[#020f0b]"
                : "overflow-hidden rounded-3xl border border-[#c9a227]/50 bg-[#04231a] shadow-[0_30px_70px_-42px_rgba(4,35,26,0.9)]"
            }
          >
            {/* نوار عنوان و کنترل‌ها */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[#c9a227]/30 bg-[#04231a] px-4 py-3.5 text-[#efe6d5] sm:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[#e9c766]/45 bg-[#c9a227]/15 text-[#e9c766]">
                  <Compass size={18} />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-[15.5px] font-extrabold text-[#f7f2e8] sm:text-[17px]">
                      {tour.heading}
                    </h2>
                    <span className="rounded-full border border-[#6fbfa4]/40 bg-[#1e8b6a]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#6fbfa4]">
                      تور مجازی ۳۶۰° • داخل برنامه
                    </span>
                  </div>
                  <p className="truncate text-[11px] text-[#9fb5ab]">
                    {tour.subtitle}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {!expanded && (
                  <>
                    <button
                      type="button"
                      onClick={() => setSideText((v) => !v)}
                      className={`hidden items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11.5px] font-bold transition-colors xl:inline-flex ${
                        sideText
                          ? "border-[#e9c766] bg-[#c9a227]/20 text-[#e9c766]"
                          : "border-[#efe6d5]/20 bg-[#efe6d5]/[0.06] text-[#cfe0d8] hover:border-[#c9a227]"
                      }`}
                    >
                      <BookOpen size={13} />
                      {sideText ? "بستن متن کناری" : "زیارت‌نامه کنار تصویر"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        textRef.current?.scrollIntoView({ behavior: "smooth" })
                      }
                      className="inline-flex items-center gap-1 rounded-full border border-[#efe6d5]/20 bg-[#efe6d5]/[0.06] px-3 py-1.5 text-[11.5px] font-bold text-[#cfe0d8] hover:border-[#c9a227] xl:hidden"
                    >
                      <BookOpen size={13} />
                      زیارت‌نامه
                    </button>
                    <button
                      type="button"
                      onClick={() => setTall((v) => !v)}
                      className="hidden items-center gap-1 rounded-full border border-[#efe6d5]/20 bg-[#efe6d5]/[0.06] px-3 py-1.5 text-[11.5px] font-bold text-[#cfe0d8] transition-colors hover:border-[#c9a227] hover:text-[#e9c766] sm:inline-flex"
                    >
                      {tall ? "ارتفاع معمولی" : "ارتفاع بیشتر"}
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setReloadKey((k) => k + 1)}
                  title="بارگذاری مجدد تور مجازی"
                  className="inline-flex items-center gap-1 rounded-full border border-[#efe6d5]/20 bg-[#efe6d5]/[0.06] px-3 py-1.5 text-[11.5px] font-bold text-[#cfe0d8] transition-colors hover:border-[#c9a227] hover:text-[#e9c766]"
                >
                  <RefreshCw size={13} />
                  <span className="hidden sm:inline">بارگذاری مجدد</span>
                </button>
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#c9a227]/60 bg-[#c9a227]/18 px-3.5 py-1.5 text-[11.5px] font-extrabold text-[#e9c766] transition-colors hover:bg-[#c9a227]/28"
                >
                  {expanded ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
                  <span>{expanded ? "خروج از تمام‌صفحه" : "تمام‌صفحه"}</span>
                </button>
              </div>
            </div>

            {/* فریم تعاملی داخل خود سایت */}
            <div
              className={
                expanded
                  ? "relative min-h-0 flex-1 w-full"
                  : tall
                    ? "relative h-[82vh] min-h-[580px] w-full"
                    : "relative h-[68vh] min-h-[460px] max-h-[760px] w-full"
              }
            >
              <TourFrame
                key={`${tour.id}-${reloadKey}`}
                tour={tour}
                onReload={() => setReloadKey((k) => k + 1)}
              />
            </div>

            {/* نوار راهنمای پایین نمایشگر */}
            {!expanded && (
              <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 border-t border-[#efe6d5]/12 bg-[#061c15] px-4 py-2.5 text-[11.5px] text-[#a9bdb4] sm:px-6">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span className="inline-flex items-center gap-1.5">
                    <Move size={12} className="text-[#e9c766]" />
                    برای چرخش ۳۶۰° تصویر را بکشید
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <ZoomIn size={12} className="text-[#e9c766]" />
                    برای بزرگ‌نمایی اسکرول کنید یا دو انگشت را باز کنید
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Compass size={12} className="text-[#e9c766]" />
                    برای ورود به بخش‌های دیگر حرم روی نشانگرها بزنید
                  </span>
                </div>
                <span className="text-[11px] text-[#7d918a]">
                  منبع:{" "}
                  <span dir="ltr" className="text-[#a9bdb4]">
                    {tour.sourceLabel}
                  </span>
                </span>
              </div>
            )}
          </div>

          {/* پنل زیارت‌نامه کنار تصویر (در دسکتاپ بزرگ هنگام فعال‌سازی) */}
          {sideText && !expanded && (
            <aside
              className={`hidden flex-col overflow-hidden rounded-3xl border border-[#c9a227]/35 bg-[var(--panel-solid)] xl:flex ${
                tall
                  ? "h-[calc(82vh+96px)] min-h-[676px]"
                  : "h-[calc(68vh+96px)] min-h-[556px] max-h-[856px]"
              }`}
            >
              <div className="shrink-0 border-b border-[var(--line)] bg-[#0e5c46]/[0.06] p-4">
                <div className="flex flex-wrap gap-1.5">
                  {texts.map((t, idx) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTextIndex(idx)}
                      className={`rounded-full px-3 py-1 text-[11.5px] font-bold transition-colors ${
                        textIndex === idx
                          ? "bg-[#0e5c46] text-[#f7f2e8]"
                          : "border border-[var(--line)] text-[var(--fg-2)] hover:border-[#c9a227]"
                      }`}
                    >
                      {t.tabLabel ?? t.title}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex-1 space-y-4 overflow-y-auto p-4">
                {currentText.sections.map((sec, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-[#c9a227]/20 bg-[#0e5c46]/[0.04] p-3.5"
                  >
                    <p
                      dir="rtl"
                      lang="ar"
                      className="font-arabic text-right text-[18px] leading-[2.3] text-[var(--fg)]"
                    >
                      {sec.ar}
                    </p>
                    {showTranslation && (
                      <p className="mt-2.5 border-t border-dashed border-[var(--line)] pt-2.5 text-[12px] leading-7 text-[var(--fg-2)]">
                        {sec.fa}
                      </p>
                    )}
                  </div>
                ))}
                <p className="text-[11px] text-[var(--fg-2)]">
                  منبع: {currentText.source}
                </p>
              </div>
            </aside>
          )}
        </div>

        {/* نوار ثبت زیارت، صلوات هدیه و لینک پخش زنده */}
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--line)] bg-[var(--panel-solid)] p-4">
            <div>
              <div className="text-[13.5px] font-extrabold">
                ثبت زیارت امروز — {tour.name}
              </div>
              <div className="num mt-0.5 text-[11.5px] text-[var(--fg-2)]">
                مجموع روزهای زیارت شما از این حرم: {fa(totalVisits)} روز
              </div>
            </div>
            <button
              type="button"
              onClick={toggleVisitToday}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-[12.5px] font-bold transition-all ${
                visitedToday
                  ? "bg-[#1e8b6a] text-[#f7f2e8]"
                  : "border border-[#1e8b6a]/50 bg-[#1e8b6a]/10 text-[#0e5c46] hover:bg-[#1e8b6a]/20 dark:text-[#6fbfa4]"
              }`}
            >
              <CheckCircle2 size={15} />
              {visitedToday ? "زیارت قبول!" : "زیارت کردم"}
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--line)] bg-[var(--panel-solid)] p-4">
            <div>
              <div className="text-[13.5px] font-extrabold">
                صلوات هدیه به {tour.name}
              </div>
              <div className="num mt-0.5 text-[11.5px] text-[var(--fg-2)]">
                تاکنون:{" "}
                <b className="text-[#8a6e1c] dark:text-[#e9c766]">
                  {fa(tourSalawat)}
                </b>{" "}
                صلوات
              </div>
            </div>
            <button
              type="button"
              onClick={addSalawat}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-l from-[#8a6e1c] via-[#c9a227] to-[#e9c766] px-4 py-2 text-[12.5px] font-extrabold text-[#061710] transition-transform active:scale-95"
            >
              <Heart size={14} />
              +۱ صلوات
            </button>
          </div>

          <Link
            href={liveHref}
            className="group flex items-center justify-between gap-3 rounded-2xl border border-[#c9a227]/40 bg-gradient-to-l from-[#073b2c] to-[#04231a] p-4 text-[#efe6d5] transition-all hover:border-[#e9c766]"
          >
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#c9a227]/20 text-[#e9c766]">
                <Radio size={18} />
              </div>
              <div>
                <div className="text-[13.5px] font-extrabold">
                  پخش زندهٔ {tour.name}
                </div>
                <div className="mt-0.5 text-[11.5px] text-[#a9bdb4]">
                  تماشای زندهٔ این حرم در همین برنامه
                </div>
              </div>
            </div>
            <ArrowLeft
              size={16}
              className="shrink-0 text-[#e9c766] transition-transform group-hover:-translate-x-1"
            />
          </Link>
        </div>
      </section>

      {/* ===== زیارت‌نامهٔ همراه ===== */}
      <section ref={textRef} className="mt-14 scroll-mt-24">
        <Reveal>
          <SectionHead
            eyebrow="ZIYARAT TEXT"
            title={`زیارت‌نامهٔ همراه — ${tour.name}`}
            desc="هنگام زیارت مجازی، می‌توانید متن زیارت‌نامهٔ این حرم را با ترجمهٔ فارسی قرائت کنید."
          />

          <div className="mt-6 rounded-3xl border border-[var(--line)] bg-[var(--panel-solid)] p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-4">
              <div className="flex flex-wrap gap-2">
                {texts.map((t, idx) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTextIndex(idx)}
                    className={`rounded-full px-4 py-2 text-[13px] font-bold transition-all ${
                      textIndex === idx
                        ? "bg-[#0e5c46] text-[#f7f2e8] shadow-sm"
                        : "border border-[var(--line)] text-[var(--fg-2)] hover:border-[#c9a227] hover:text-[var(--fg)]"
                    }`}
                  >
                    {t.title}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-[12px]">
                <button
                  type="button"
                  onClick={() => setShowTranslation((v) => !v)}
                  className={`rounded-full border px-3 py-1.5 font-bold transition-colors ${
                    showTranslation
                      ? "border-[#c9a227] bg-[#c9a227]/12 text-[#8a6e1c] dark:text-[#e9c766]"
                      : "border-[var(--line)] text-[var(--fg-2)]"
                  }`}
                >
                  {showTranslation ? "ترجمه: روشن" : "ترجمه: خاموش"}
                </button>
                <button
                  type="button"
                  onClick={() => setLargeFont((v) => !v)}
                  className={`rounded-full border px-3 py-1.5 font-bold transition-colors ${
                    largeFont
                      ? "border-[#c9a227] bg-[#c9a227]/12 text-[#8a6e1c] dark:text-[#e9c766]"
                      : "border-[var(--line)] text-[var(--fg-2)]"
                  }`}
                >
                  {largeFont ? "خط: درشت" : "خط: معمولی"}
                </button>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-[12.5px] text-[var(--fg-2)]">
                <Sparkles size={14} className="text-[#c9a227]" />
                {currentText.subtitle}
              </p>
              <span className="text-[11.5px] font-bold text-[#8a6e1c] dark:text-[#c9a227]">
                منبع: {currentText.source}
              </span>
            </div>

            <div className="mt-5 space-y-4">
              {currentText.sections.map((sec, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-[#c9a227]/25 bg-[#0e5c46]/[0.045] p-4 sm:p-6 dark:bg-[#6fbfa4]/[0.05]"
                >
                  <p
                    dir="rtl"
                    lang="ar"
                    className={`font-arabic text-right text-[var(--fg)] ${
                      largeFont
                        ? "text-[clamp(1.35rem,3vw,1.9rem)] leading-[2.6]"
                        : "text-[clamp(1.15rem,2.4vw,1.5rem)] leading-[2.45]"
                    }`}
                  >
                    {sec.ar}
                  </p>
                  {showTranslation && (
                    <p
                      className={`mt-4 border-t border-dashed border-[#c9a227]/35 pt-3.5 text-justify text-[var(--fg-2)] ${
                        largeFont
                          ? "text-[14.5px] leading-9"
                          : "text-[13px] leading-8"
                      }`}
                    >
                      {sec.fa}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-6 flex justify-center">
              <Islimi className="h-6 w-40 opacity-70" />
            </div>

            <p className="mt-3 text-center text-[11px] text-[var(--fg-2)]">
              نکته: تور مجازی بالا مستقیماً درون همین سایت اجرا می‌شود؛ تنها در
              صورتی که مرورگر یا شبکهٔ شما مانع بارگذاری فریم شد، می‌توانید{" "}
              <a
                href={tour.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 font-bold text-[#8a6e1c] underline underline-offset-4 dark:text-[#e9c766]"
              >
                نسخهٔ مستقیم را باز کنید
                <ExternalLink size={10} />
              </a>
              .
            </p>
          </div>
        </Reveal>
      </section>

      {!ready && (
        <span className="sr-only" aria-hidden="true">
          در حال آماده‌سازی اطلاعات…
        </span>
      )}
    </div>
  );
}
