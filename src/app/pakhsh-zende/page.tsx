"use client";

/* بخش جدید: «پخش زنده» — همهٔ ۹ حرم مطهر موجود در alharamlive.com/fa با پخش مستقیم داخل برنامه */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Check,
  Compass,
  Copy,
  ExternalLink,
  Heart,
  Info,
  Link2,
  MapPin,
  Play,
  Plus,
  Radio,
  RefreshCw,
  Server,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useStore } from "@/lib/store";
import {
  IMAM_QUICK_LINKS,
  LIVE_SHRINES,
  SHRINE_CATEGORIES,
  type ShrineCategory,
  type StreamKind,
  type StreamSource,
} from "@/lib/live-shrines";
import {
  loadCustomSources,
  parseCustomStreamUrl,
  saveCustomSources,
  type CustomSource,
} from "@/lib/custom-sources";
import { fa, formatHijri, formatJalali, fromKey } from "@/lib/dates";
import { Chip, Islimi, Reveal, SectionHead } from "@/components/ui";
import { PageClockBadge } from "@/components/live-clock";
import { LivePlayer } from "@/components/live-player";

type DynamicStream = {
  shrineId: string;
  playerId: number;
  kind: StreamKind;
  url: string;
  rawUrl: string;
};

function normalizeCompareUrl(u: string): string {
  return u.split("?")[0].replace(/\/+$/, "").toLowerCase();
}

export default function PakhshZendePage() {
  const { store, today } = useStore();
  const now = fromKey(today);
  const hijriOffset = store.settings.rajab.hijriOffset ?? 0;

  const [selectedId, setSelectedId] = useState<string>(LIVE_SHRINES[0].id);
  const [sourceIndexByShrine, setSourceIndexByShrine] = useState<
    Record<string, number>
  >({});
  const [category, setCategory] = useState<"همه" | ShrineCategory>("همه");
  const [theater, setTheater] = useState(false);
  const [dynamicMap, setDynamicMap] = useState<Record<string, DynamicStream>>(
    {}
  );
  const [syncing, setSyncing] = useState(false);
  const [syncNote, setSyncNote] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [salawat, setSalawat] = useState(0);

  /* پخش مستقیم دلخواه (غیر یوتیوب) — ذخیره‌شده روی همین دستگاه */
  const [customSources, setCustomSources] = useState<CustomSource[]>([]);
  const [customReady, setCustomReady] = useState(false);
  const [customFormOpen, setCustomFormOpen] = useState(false);
  const [customUrl, setCustomUrl] = useState("");
  const [customLabel, setCustomLabel] = useState("");
  const [customError, setCustomError] = useState<string | null>(null);
  const [customNote, setCustomNote] = useState<string | null>(null);

  const stageRef = useRef<HTMLElement>(null);
  const customFormRef = useRef<HTMLDivElement>(null);

  // بارگذاری لینک‌های پخش مستقیم دلخواه ذخیره‌شده روی دستگاه
  useEffect(() => {
    const t = window.setTimeout(() => {
      setCustomSources(loadCustomSources());
      setCustomReady(true);
    }, 0);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!customReady) return;
    saveCustomSources(customSources);
  }, [customSources, customReady]);

  // پشتیبانی از لینک مستقیم مثل /pakhsh-zende?shrine=imam-reza
  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        const sp = new URLSearchParams(window.location.search);
        const q = sp.get("shrine");
        if (q && LIVE_SHRINES.some((s) => s.id === q)) {
          setSelectedId(q);
        }
      } catch {
        /* نادیده بگیر */
      }
    }, 0);
    return () => window.clearTimeout(t);
  }, []);

  const syncStreams = useCallback(async (force = false) => {
    setSyncing(true);
    try {
      const res = await fetch(
        force ? "/api/live-streams?refresh=1" : "/api/live-streams",
        { cache: "no-store" }
      );
      if (res.ok) {
        const json = (await res.json()) as {
          ok?: boolean;
          streams?: Record<string, DynamicStream>;
        };
        if (json.streams && Object.keys(json.streams).length > 0) {
          setDynamicMap(json.streams);
          if (force) {
            setSyncNote(
              `لینک‌های پخش زنده با AlHaramLive بررسی و به‌روز شدند (${fa(
                Object.keys(json.streams).length
              )} حرم).`
            );
            window.setTimeout(() => setSyncNote(null), 4000);
          }
        } else if (force) {
          setSyncNote("از سرورهای داخلی و آمادهٔ برنامه استفاده می‌شود.");
          window.setTimeout(() => setSyncNote(null), 4000);
        }
      }
    } catch {
      if (force) {
        setSyncNote(
          "اتصال به سرور همگام‌سازی برقرار نشد؛ سرورهای آماده همچنان فعال‌اند."
        );
        window.setTimeout(() => setSyncNote(null), 4000);
      }
    } finally {
      setSyncing(false);
    }
  }, []);

  // بررسی بی‌صدای آخرین لینک‌های AlHaramLive هنگام ورود (در صورت تغییر لینک توسط سایت مرجع)
  useEffect(() => {
    const t = window.setTimeout(() => {
      void syncStreams(false);
    }, 300);
    return () => window.clearTimeout(t);
  }, [syncStreams]);

  const activeShrine = useMemo(
    () => LIVE_SHRINES.find((s) => s.id === selectedId) ?? LIVE_SHRINES[0],
    [selectedId]
  );

  const activeSources: StreamSource[] = useMemo(() => {
    /* لینک‌های مستقیم دلخواه کاربر (غیر یوتیوب) ابتدا قرار می‌گیرند */
    const customForShrine = customSources
      .filter((c) => c.shrineId === activeShrine.id)
      .map<StreamSource>((c) => ({
        id: c.id,
        label: c.label,
        kind: c.kind,
        url: c.url,
        badge: c.kind === "hls" ? "دلخواه • HLS" : "دلخواه • فریم",
        hint: "منبع پخش مستقیم دلخواه که خودتان افزوده‌اید (روی همین دستگاه ذخیره می‌شود).",
        iranFriendly: true,
      }));

    const list = [...customForShrine, ...activeShrine.sources];
    const dyn = dynamicMap[activeShrine.id];
    if (dyn) {
      const dynNorm = normalizeCompareUrl(dyn.url);
      const exists = list.some(
        (s) =>
          s.url === dyn.url ||
          (!dyn.url.includes("live_stream") &&
            normalizeCompareUrl(s.url) === dynNorm)
      );
      if (!exists) {
        list.splice(Math.min(customForShrine.length + 1, list.length), 0, {
          id: `${activeShrine.id}-alharam-fresh`,
          label: "سرور تازهٔ AlHaramLive",
          kind: dyn.kind,
          url: dyn.url,
          badge: dyn.kind === "hls" ? "به‌روز • HLS" : "به‌روز • یوتیوب",
          hint: "جدیدترین لینک دریافت‌شده به‌صورت خودکار از سایت AlHaramLive.",
          iranFriendly: dyn.kind === "hls",
        });
      }
    }
    return list;
  }, [activeShrine, dynamicMap, customSources]);

  /** آیا این حرم سرور پخش مستقیم (غیر یوتیوب) دارد؟ */
  const hasDirectSource = activeSources.some(
    (s) => s.kind === "hls" || s.kind === "iframe"
  );
  const customForActive = customSources.filter(
    (c) => c.shrineId === activeShrine.id
  );

  const rawIdx = sourceIndexByShrine[activeShrine.id] ?? 0;
  const activeSourceIdx = rawIdx < activeSources.length ? rawIdx : 0;
  const activeSource = activeSources[activeSourceIdx];

  const selectShrine = (id: string, scroll = false) => {
    setSelectedId(id);
    setCopied(false);
    if (scroll) {
      stageRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const selectSource = (idx: number) => {
    setSourceIndexByShrine((prev) => ({ ...prev, [activeShrine.id]: idx }));
  };

  const nextSource = () => {
    if (activeSources.length <= 1) return;
    selectSource((activeSourceIdx + 1) % activeSources.length);
  };

  const flashCustomNote = (msg: string) => {
    setCustomNote(msg);
    window.setTimeout(() => setCustomNote(null), 4500);
  };

  const openCustomForm = () => {
    setCustomFormOpen(true);
    setCustomError(null);
    window.setTimeout(() => {
      customFormRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 60);
  };

  const addCustomSource = () => {
    const parsed = parseCustomStreamUrl(customUrl);
    if (!parsed.ok) {
      setCustomError(parsed.error);
      return;
    }
    const existing = customSources.find(
      (c) =>
        c.shrineId === activeShrine.id &&
        normalizeCompareUrl(c.url) === normalizeCompareUrl(parsed.url)
    );
    if (existing) {
      const idx = customSources
        .filter((c) => c.shrineId === activeShrine.id)
        .findIndex((c) => c.id === existing.id);
      selectSource(Math.max(idx, 0));
      setCustomError(null);
      flashCustomNote("این لینک از قبل در فهرست بود و اکنون در حال پخش است.");
      return;
    }
    const entry: CustomSource = {
      id: `cs-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      shrineId: activeShrine.id,
      label: customLabel.trim() || parsed.suggestedLabel || "پخش مستقیم دلخواه",
      kind: parsed.kind,
      url: parsed.url,
      createdAt: Date.now(),
    };
    const existingCustomCount = customSources.filter(
      (c) => c.shrineId === activeShrine.id
    ).length;
    setCustomSources((prev) => [...prev, entry]);
    setSourceIndexByShrine((prev) => ({
      ...prev,
      [activeShrine.id]: existingCustomCount,
    }));
    setCustomUrl("");
    setCustomLabel("");
    setCustomError(null);
    setCustomFormOpen(false);
    flashCustomNote(
      `لینک پخش مستقیم «${entry.label}» اضافه شد و همین حالا در حال پخش است.`
    );
  };

  const removeCustomSource = (id: string) => {
    setCustomSources((prev) => prev.filter((c) => c.id !== id));
    setSourceIndexByShrine((prev) => ({ ...prev, [activeShrine.id]: 0 }));
    flashCustomNote("لینک دلخواه حذف شد.");
  };

  const filteredShrines = useMemo(
    () =>
      category === "همه"
        ? LIVE_SHRINES
        : LIVE_SHRINES.filter((s) => s.category === category),
    [category]
  );

  const copySalam = async () => {
    const txt = `${activeShrine.name}:\n«${activeShrine.salam.ar}»\n${activeShrine.salam.fa}\n— قرار عاشقی`;
    try {
      await navigator.clipboard.writeText(txt);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      /* نادیده بگیر */
    }
  };

  return (
    <div className="mx-auto max-w-[1320px] px-4 pb-24 pt-8 sm:px-6 sm:pt-10">
      {/* ===== سربرگ ===== */}
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-bl from-[#073b2c] via-[#0b2a22] to-[#04231a] px-6 py-8 text-[#efe6d5] sm:px-9 sm:py-10">
        <img
          src="/images/karbala.jpg"
          alt="پخش زنده حرم‌های مطهر"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-22"
          loading="eager"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(to left, rgba(4,35,26,0.96) 28%, rgba(4,35,26,0.74))",
          }}
        />
        <div className="tile-pattern pointer-events-none absolute inset-0 opacity-[0.1]" />

        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.26em] text-[#e9c766]">
              <Radio size={14} />
              LIVE HOLY SHRINES • 24/7
            </div>
            <h1 className="mt-3 text-[clamp(2rem,5vw,3.1rem)] font-extrabold leading-tight">
              پخش زندهٔ حرم‌های مطهر
            </h1>
            <p className="mt-2.5 text-[14px] leading-8 text-[#c2d4cc]">
              تماشای مستقیم و ۲۴ ساعتهٔ همهٔ{" "}
              <strong className="num text-[#f2dd9b]">
                {fa(LIVE_SHRINES.length)} حرم و مکان مقدس
              </strong>{" "}
              (امام علی، امام حسین، امام رضا، کاظمین، سامرا، حضرت عباس، حضرت
              معصومه، مکه و مدینه) درست داخل همین برنامه — با بهره‌گیری از
              منابع{" "}
              <span dir="ltr" className="text-[#e9c766]">
                AlHaramLive
              </span>{" "}
              و سرورهای رسمی حرم‌ها.
            </p>
          </div>

          <div className="flex flex-col items-start gap-4 sm:items-end">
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

            <button
              type="button"
              onClick={() => void syncStreams(true)}
              disabled={syncing}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#e9c766]/45 bg-[#c9a227]/12 px-4 py-1.5 text-[12px] font-bold text-[#e9c766] transition-colors hover:bg-[#c9a227]/22 disabled:opacity-55"
            >
              <RefreshCw size={13} className={syncing ? "animate-spin" : ""} />
              {syncing ? "در حال بررسی لینک‌ها…" : "به‌روزرسانی لینک‌ها از AlHaramLive"}
            </button>
          </div>
        </div>
      </header>

      {syncNote && (
        <div className="anim-rise mt-4 rounded-2xl border border-[#1e8b6a]/55 bg-[#1e8b6a]/10 px-4 py-3 text-[13px] font-bold text-[#0e5c46] dark:text-[#6fbfa4]">
          {syncNote}
        </div>
      )}

      {/* ===== انتخاب سریع بر اساس نام امامان و معصومین ===== */}
      <section className="mt-5 rounded-2xl border border-[var(--line)] bg-[var(--panel-solid)] px-4 py-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
          <span className="shrink-0 text-[11.5px] font-extrabold text-[#8a6e1c] dark:text-[#e9c766]">
            انتخاب سریع:
          </span>
          {IMAM_QUICK_LINKS.map((item) => {
            const on = activeShrine.id === item.shrineId;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => selectShrine(item.shrineId, false)}
                className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1 text-[11.5px] font-bold transition-all ${
                  on
                    ? "border-[#c9a227] bg-[#0e5c46] text-[#f7f2e8]"
                    : "border-[var(--line)] text-[var(--fg-2)] hover:border-[#c9a227] hover:text-[var(--fg)]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* ===== صحنهٔ اصلی پخش زنده + فهرست کناری همهٔ ۹ حرم ===== */}
      <section ref={stageRef} className="mt-6 scroll-mt-24">
        <div
          className={`grid gap-6 ${
            theater ? "" : "lg:grid-cols-[minmax(0,1.65fr)_minmax(0,0.85fr)]"
          }`}
        >
          {/* ستون پخش‌کننده */}
          <div className="min-w-0 space-y-4">
            <LivePlayer
              shrine={activeShrine}
              source={activeSource}
              hasNextSource={activeSources.length > 1}
              onNextSource={nextSource}
              theater={theater}
              onToggleTheater={() => setTheater((v) => !v)}
            />

            {/* انتخاب سرور پخش */}
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--panel-solid)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[12.5px] font-extrabold">
                  <Server size={14} className="text-[#c9a227]" />
                  سرورهای پخش {activeShrine.shortName} (
                  <span className="num">{fa(activeSources.length)}</span>)
                </div>
                <a
                  href={activeShrine.alharamUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] text-[var(--fg-2)] underline-offset-4 hover:text-[#c9a227] hover:underline"
                >
                  صفحهٔ مرجع در AlHaramLive
                  <ExternalLink size={11} />
                </a>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {activeSources.map((src, idx) => {
                  const on = idx === activeSourceIdx;
                  const isCustom = src.id.startsWith("cs-");
                  return (
                    <span
                      key={src.id}
                      className={`inline-flex items-center gap-1 rounded-full border transition-all ${
                        on
                          ? "border-[#c9a227] bg-[#0e5c46] text-[#f7f2e8] shadow-sm"
                          : "border-[var(--line)] bg-[var(--bg)]/60 text-[var(--fg-2)] hover:border-[#c9a227]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => selectSource(idx)}
                        className="inline-flex items-center gap-2 rounded-full py-2 pl-1 pr-3.5 text-[12px] font-bold"
                      >
                        <span>{src.label}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] ${
                            on
                              ? "bg-[#e9c766]/20 text-[#f2dd9b]"
                              : "bg-[var(--line)] text-[var(--fg-2)]"
                          }`}
                        >
                          {src.badge}
                        </span>
                      </button>
                      {isCustom && (
                        <button
                          type="button"
                          onClick={() => removeCustomSource(src.id)}
                          aria-label={`حذف لینک دلخواه ${src.label}`}
                          title="حذف این لینک دلخواه"
                          className={`ml-0.5 rounded-full p-1 pl-0.5 transition-colors ${
                            on
                              ? "text-[#f2dd9b] hover:bg-[#04231a]/25"
                              : "text-[var(--fg-2)] hover:text-[#b4443a]"
                          }`}
                        >
                          <X size={13} />
                        </button>
                      )}
                    </span>
                  );
                })}
              </div>

              {activeSource.hint && (
                <p className="mt-3 flex items-start gap-1.5 text-[11.5px] leading-6 text-[var(--fg-2)]">
                  <Info
                    size={13}
                    className="mt-1 shrink-0 text-[#c9a227]"
                  />
                  <span>{activeSource.hint}</span>
                </p>
              )}

              {/* توضیح نبود سرور پخش مستقیم رسمی (مثلاً حرم امام علی ع و سامرا) */}
              {activeShrine.directNote && !hasDirectSource && (
                <div className="mt-4 rounded-2xl border border-[#c9a227]/45 bg-[#c9a227]/[0.08] p-4">
                  <div className="flex items-start gap-2.5">
                    <Info
                      size={15}
                      className="mt-1 shrink-0 text-[#8a6e1c] dark:text-[#e9c766]"
                    />
                    <div className="min-w-0">
                      <div className="text-[12.5px] font-extrabold text-[#8a6e1c] dark:text-[#e9c766]">
                        پخش مستقیم رسمی (غیر یوتیوب) برای این حرم در دسترس نیست
                      </div>
                      <p className="mt-1.5 text-[12px] leading-7 text-[var(--fg-2)]">
                        {activeShrine.directNote}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={openCustomForm}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#0e5c46] px-4 py-2 text-[12px] font-bold text-[#f7f2e8] transition-colors hover:bg-[#146b51]"
                        >
                          <Link2 size={13} />
                          افزودن لینک پخش مستقیم دلخواه (HLS)
                        </button>
                        {activeShrine.virtualTourHref && (
                          <Link
                            href={activeShrine.virtualTourHref}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#c9a227]/60 bg-[#c9a227]/12 px-4 py-2 text-[12px] font-bold text-[#8a6e1c] transition-colors hover:bg-[#c9a227]/22 dark:text-[#e9c766]"
                          >
                            <Compass size={13} />
                            زیارت مجازی ۳۶۰° (سرور داخل ایران)
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* فرم افزودن پخش مستقیم دلخواه (غیر یوتیوب) */}
              <div
                ref={customFormRef}
                className="mt-4 rounded-2xl border border-dashed border-[var(--line)] bg-[var(--bg)]/45 p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Link2 size={14} className="text-[#c9a227]" />
                    <span className="text-[12.5px] font-extrabold">
                      پخش مستقیم دلخواه بدون یوتیوب (HLS یا صفحهٔ پخش)
                    </span>
                    <span className="num rounded-full border border-[var(--line)] px-2 py-0.5 text-[10.5px] text-[var(--fg-2)]">
                      {fa(customForActive.length)} لینک برای این حرم
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (customFormOpen) {
                        setCustomFormOpen(false);
                        setCustomError(null);
                      } else {
                        openCustomForm();
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#c9a227]/55 bg-[#c9a227]/12 px-3.5 py-1.5 text-[11.5px] font-bold text-[#8a6e1c] transition-colors hover:bg-[#c9a227]/22 dark:text-[#e9c766]"
                  >
                    {customFormOpen ? <X size={12} /> : <Plus size={12} />}
                    {customFormOpen ? "بستن فرم" : "افزودن لینک"}
                  </button>
                </div>

                {!customFormOpen && (
                  <p className="mt-2 text-[11.5px] leading-6 text-[var(--fg-2)]">
                    اگر لینک پخش مستقیم (مثلاً <span dir="ltr" className="font-mono">.m3u8</span> یا صفحهٔ پخش/امبد) از این حرم دارید، اینجا وارد کنید تا در همین پخش‌کنندهٔ داخلی — بدون یوتیوب — پخش شود. لینک‌ها روی همین دستگاه ذخیره می‌شوند.
                  </p>
                )}

                {customNote && (
                  <div className="anim-rise mt-2.5 rounded-xl border border-[#1e8b6a]/55 bg-[#1e8b6a]/10 px-3.5 py-2.5 text-[12px] font-bold text-[#0e5c46] dark:text-[#6fbfa4]">
                    {customNote}
                  </div>
                )}

                {customFormOpen && (
                  <div className="anim-rise mt-3 space-y-2.5">
                    <div className="grid gap-2.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
                      <div>
                        <label
                          className="mb-1 block text-[11.5px] font-bold text-[var(--fg-2)]"
                          htmlFor="custom-label"
                        >
                          نام سرور (اختیاری)
                        </label>
                        <input
                          id="custom-label"
                          value={customLabel}
                          onChange={(e) => setCustomLabel(e.target.value)}
                          placeholder="مثلاً پخش مستقیم نجف (HLS)"
                          className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-[13px] outline-none transition-colors focus:border-[#c9a227]"
                        />
                      </div>
                      <div>
                        <label
                          className="mb-1 block text-[11.5px] font-bold text-[var(--fg-2)]"
                          htmlFor="custom-url"
                        >
                          لینک پخش مستقیم (https) *
                        </label>
                        <input
                          id="custom-url"
                          dir="ltr"
                          value={customUrl}
                          onChange={(e) => {
                            setCustomUrl(e.target.value);
                            setCustomError(null);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") addCustomSource();
                            if (e.key === "Escape") setCustomFormOpen(false);
                          }}
                          placeholder="https://example.com/live/stream.m3u8"
                          className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-left font-mono text-[12.5px] outline-none transition-colors focus:border-[#c9a227]"
                        />
                      </div>
                    </div>

                    {customError && (
                      <p
                        role="alert"
                        className="rounded-xl border border-[#b4443a]/50 bg-[#b4443a]/10 px-3.5 py-2.5 text-[12px] font-bold leading-6 text-[#b4443a] dark:text-[#f0a8a2]"
                      >
                        {customError}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={addCustomSource}
                        disabled={!customUrl.trim()}
                        className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-l from-[#8a6e1c] via-[#c9a227] to-[#e9c766] px-4 py-2 text-[12.5px] font-extrabold text-[#061710] transition-transform hover:-translate-y-0.5 disabled:opacity-45"
                      >
                        <Play size={13} fill="currentColor" />
                        افزودن و پخش
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCustomFormOpen(false);
                          setCustomError(null);
                        }}
                        className="rounded-full border border-[var(--line)] px-4 py-2 text-[12.5px]"
                      >
                        انصراف
                      </button>
                      <button
                        type="button"
                        onClick={openCustomForm}
                        className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11.5px] text-[var(--fg-2)] underline-offset-4 hover:text-[#c9a227] hover:underline"
                      >
                        <ExternalLink size={11} />
                        صفحهٔ مرجع AlHaramLive
                      </button>
                    </div>

                    <p className="text-[11px] leading-6 text-[var(--fg-2)]">
                      راهنما: برای استریم‌های <b className="font-mono text-[10.5px]">HLS</b> لینک <span dir="ltr" className="font-mono text-[10.5px]">.m3u8</span> را وارد کنید (بدون نیاز به یوتیوب پخش می‌شود). برای صفحات پخش یا امبد، نشانی همان صفحه را وارد کنید تا داخل فریم داخلی همین برنامه باز شود. لینک‌های یوتیوب در فهرست سرورهای بالا قرار دارند.
                    </p>
                  </div>
                )}

                {customForActive.length > 0 && !customFormOpen && (
                  <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px] text-[var(--fg-2)]">
                    <span>لینک‌های دلخواه شما برای این حرم در فهرست سرورها (ابتدای فهرست، با برچسب «دلخواه») قرار گرفته‌اند.</span>
                    <Trash2 size={12} className="hidden" />
                  </div>
                )}
              </div>
            </div>

            {/* معرفی و سلام کوتاه به حرم در حال پخش */}
            <div className="rounded-3xl border border-[#c9a227]/35 bg-[var(--panel-solid)] p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[11.5px] text-[#8a6e1c] dark:text-[#e9c766]">
                    <span className="inline-flex items-center gap-1 font-bold">
                      <MapPin size={13} />
                      {activeShrine.city}، {activeShrine.country}
                    </span>
                    <span className="opacity-40">•</span>
                    <span>{activeShrine.category}</span>
                  </div>
                  <h3 className="mt-1.5 text-[17px] font-extrabold">
                    {activeShrine.figures}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-7 text-[var(--fg-2)]">
                    {activeShrine.description}
                  </p>
                </div>

                {activeShrine.virtualTourHref && (
                  <Link
                    href={activeShrine.virtualTourHref}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#c9a227]/55 bg-[#c9a227]/12 px-4 py-2 text-[12px] font-extrabold text-[#8a6e1c] transition-colors hover:bg-[#c9a227]/22 dark:text-[#e9c766]"
                  >
                    <Compass size={14} />
                    زیارت مجازی ۳۶۰°
                  </Link>
                )}
              </div>

              <div className="mt-4 rounded-2xl border border-[#1e8b6a]/28 bg-[#0e5c46]/[0.055] p-4 dark:bg-[#6fbfa4]/[0.06]">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11.5px] font-extrabold text-[#0e5c46] dark:text-[#6fbfa4]">
                    <Sparkles size={13} />
                    سلام و عرض ارادت
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSalawat((n) => n + 1)}
                      className="num inline-flex items-center gap-1 rounded-full border border-[#c9a227]/45 bg-[#c9a227]/10 px-2.5 py-1 text-[11px] font-bold text-[#8a6e1c] transition-transform active:scale-95 dark:text-[#e9c766]"
                    >
                      <Heart size={11} />
                      صلوات {salawat > 0 ? `(${fa(salawat)})` : "+۱"}
                    </button>
                    <button
                      type="button"
                      onClick={copySalam}
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] px-2.5 py-1 text-[11px] text-[var(--fg-2)] hover:border-[#c9a227] hover:text-[var(--fg)]"
                    >
                      {copied ? (
                        <>
                          <Check size={11} className="text-[#1e8b6a]" />
                          <span className="text-[#1e8b6a]">کپی شد</span>
                        </>
                      ) : (
                        <>
                          <Copy size={11} /> کپی
                        </>
                      )}
                    </button>
                  </div>
                </div>
                <p
                  dir="rtl"
                  lang="ar"
                  className="mt-3 font-arabic text-right text-[clamp(1.1rem,2.3vw,1.4rem)] leading-[2.35] text-[var(--fg)]"
                >
                  {activeShrine.salam.ar}
                </p>
                <p className="mt-2.5 border-t border-dashed border-[#1e8b6a]/30 pt-2.5 text-[12.5px] leading-7 text-[var(--fg-2)]">
                  {activeShrine.salam.fa}
                </p>
                <p className="mt-1.5 text-[10.5px] font-bold text-[#8a6e1c] dark:text-[#c9a227]">
                  {activeShrine.salam.source}
                </p>
              </div>
            </div>
          </div>

          {/* فهرست کناری همهٔ ۹ حرم */}
          {!theater && (
            <aside className="flex flex-col overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--panel-solid)] lg:max-h-[760px]">
              <div className="flex shrink-0 items-center justify-between border-b border-[var(--line)] bg-[#0e5c46]/[0.06] px-4 py-3.5">
                <div className="flex items-center gap-2 text-[14px] font-extrabold">
                  <Radio size={15} className="text-[#c9a227]" />
                  فهرست همهٔ حرم‌ها
                </div>
                <span className="num rounded-full border border-[#c9a227]/45 bg-[#c9a227]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#8a6e1c] dark:text-[#e9c766]">
                  {fa(LIVE_SHRINES.length)} حرم
                </span>
              </div>

              <div className="flex-1 divide-y divide-[var(--line)] overflow-y-auto">
                {LIVE_SHRINES.map((s) => {
                  const active = s.id === activeShrine.id;
                  const hasDirect = s.sources.some((x) => x.iranFriendly);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => selectShrine(s.id, false)}
                      className={`group flex w-full items-center gap-3 px-3.5 py-3 text-right transition-colors ${
                        active
                          ? "bg-[#c9a227]/14"
                          : "hover:bg-[#0e5c46]/[0.05] dark:hover:bg-[#efe6d5]/[0.04]"
                      }`}
                    >
                      <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-[var(--line)] bg-[#04231a]">
                        <img
                          src={s.image}
                          alt={s.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        {active && (
                          <div className="absolute inset-0 grid place-items-center bg-[#04231a]/55">
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#c9a227] text-[#061710]">
                              <Play size={11} fill="currentColor" />
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <span
                            className={`truncate text-[13.5px] font-extrabold ${
                              active
                                ? "text-[#073b2c] dark:text-[#e9c766]"
                                : "text-[var(--fg)]"
                            }`}
                          >
                            {s.name}
                          </span>
                          {active && (
                            <span className="shrink-0 rounded-full bg-[#ef4444]/15 px-2 py-0.5 text-[9.5px] font-extrabold text-[#dc2626] dark:text-[#fca5a5]">
                              در حال پخش
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 truncate text-[11px] text-[var(--fg-2)]">
                          {s.city} • {hasDirect ? "پخش مستقیم" : "یوتیوب"}
                        </div>
                        <div className="mt-0.5 truncate text-[10.5px] text-[var(--fg-2)]/80">
                          {s.figures}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </aside>
          )}
        </div>
      </section>

      {/* ===== گالری کامل همهٔ ۹ حرم ===== */}
      <section className="mt-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHead
            eyebrow="ALL SHRINES"
            title="همهٔ حرم‌های مطهر (۹ پخش زنده)"
            desc="تمام حرم‌ها و اماکن مقدس موجود در سایت AlHaramLive در این بخش قرار گرفته‌اند. با کلیک روی هر کارت، پخش زندهٔ آن مستقیماً در بالای همین صفحه باز می‌شود."
          />
          <div className="flex flex-wrap gap-2">
            {SHRINE_CATEGORIES.map((c) => {
              const cnt =
                c === "همه"
                  ? LIVE_SHRINES.length
                  : LIVE_SHRINES.filter((s) => s.category === c).length;
              return (
                <Chip
                  key={c}
                  active={category === c}
                  onClick={() => setCategory(c)}
                >
                  {c} ({fa(cnt)})
                </Chip>
              );
            })}
          </div>
        </div>

        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredShrines.map((s, i) => {
            const active = s.id === activeShrine.id;
            const hasDirect = s.sources.some((x) => x.iranFriendly);
            return (
              <Reveal key={s.id} delay={Math.min(i * 0.04, 0.2)} y={14}>
                <button
                  type="button"
                  onClick={() => selectShrine(s.id, true)}
                  className={`group flex h-full w-full flex-col overflow-hidden rounded-3xl border bg-[var(--panel-solid)] text-right transition-all duration-300 hover:-translate-y-1 ${
                    active
                      ? "border-[#c9a227] ring-2 ring-[#c9a227]/50 ring-offset-2 ring-offset-[var(--bg)]"
                      : "border-[var(--line)] hover:border-[#c9a227]/65"
                  }`}
                >
                  <div className="relative h-44 w-full overflow-hidden bg-[#04231a]">
                    <img
                      src={s.image}
                      alt={s.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04231a] via-[#04231a]/30 to-[#04231a]/20" />

                    <div className="absolute inset-x-3.5 top-3.5 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#04231a]/75 px-2.5 py-0.5 text-[10.5px] font-bold text-[#f7f2e8] backdrop-blur-sm">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            active ? "animate-ping bg-[#ef4444]" : "bg-[#ef4444]"
                          }`}
                        />
                        {active ? "در حال نمایش" : "پخش زنده"}
                      </span>
                      <span className="rounded-full border border-[#e9c766]/40 bg-[#04231a]/75 px-2.5 py-0.5 text-[10px] font-bold text-[#e9c766] backdrop-blur-sm">
                        {hasDirect ? "مستقیم / بدون یوتیوب" : "یوتیوب"}
                      </span>
                    </div>

                    <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-2">
                      <div>
                        <div className="text-[11px] text-[#e9c766]">
                          {s.city}، {s.country}
                        </div>
                        <h3 className="mt-0.5 text-[16.5px] font-extrabold text-[#f7f2e8]">
                          {s.name}
                        </h3>
                      </div>
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#c9a227] text-[#061710] shadow-lg transition-transform duration-300 group-hover:scale-110">
                        <Play size={15} fill="currentColor" />
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <p className="text-[12px] font-bold leading-6 text-[var(--fg)]">
                      {s.figures}
                    </p>
                    <p className="mt-1.5 flex-1 text-[12px] leading-6 text-[var(--fg-2)]">
                      {s.description}
                    </p>
                    <div className="num mt-3 flex items-center justify-between border-t border-dashed border-[var(--line)] pt-2.5 text-[11px] text-[var(--fg-2)]">
                      <span>{fa(s.sources.length)} سرور پخش</span>
                      <span className="font-bold text-[#0e5c46] dark:text-[#e9c766]">
                        {active ? "انتخاب‌شده" : "تماشای زنده ←"}
                      </span>
                    </div>
                  </div>
                </button>
              </Reveal>
            );
          })}
        </div>

        <div className="mt-10 flex justify-center">
          <Islimi className="h-6 w-44 opacity-70" />
        </div>
        <p className="mx-auto mt-3 max-w-2xl text-center text-[11.5px] leading-6 text-[var(--fg-2)]">
          توجه: پخش زندهٔ برخی حرم‌ها ممکن است در ساعاتی از شبانه‌روز از سوی
          سرور مبدأ (آستان مقدس) موقتاً قطع یا جابه‌جا شود. برای سرورهای «مستقیم
          HLS / ایران» اتصال بدون فیلترشکن و برای سرورهای «یوتیوب» اتصال دارای
          دسترسی به یوتیوب توصیه می‌شود. مرجع فهرست حرم‌ها:{" "}
          <a
            href="https://www.alharamlive.com/fa/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-[#8a6e1c] underline-offset-4 hover:underline dark:text-[#e9c766]"
            dir="ltr"
          >
            alharamlive.com/fa
          </a>
        </p>
      </section>
    </div>
  );
}
