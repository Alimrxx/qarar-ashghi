"use client";

/* پخش‌کنندهٔ داخلی پخش زنده (HLS با hls.js / سافاری + یوتیوب و فریم‌های داخلی) */

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeftRight,
  ExternalLink,
  Loader2,
  Maximize2,
  Minimize2,
  Play,
  RefreshCw,
  Volume2,
  VolumeX,
} from "lucide-react";
import type HlsType from "hls.js";
import type { LiveShrine, StreamSource } from "@/lib/live-shrines";
import { fa } from "@/lib/dates";

type Props = {
  shrine: LiveShrine;
  source: StreamSource;
  hasNextSource: boolean;
  onNextSource: () => void;
  theater?: boolean;
  onToggleTheater?: () => void;
};

type QualityLevel = { index: number; label: string };

function HlsSurface({
  shrine,
  source,
  hasNextSource,
  onNextSource,
  onReload,
}: {
  shrine: LiveShrine;
  source: StreamSource;
  hasNextSource: boolean;
  onNextSource: () => void;
  onReload: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<HlsType | null>(null);
  const [status, setStatus] = useState<"loading" | "playing" | "paused" | "error">("loading");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [mutedNotice, setMutedNotice] = useState(false);
  const [levels, setLevels] = useState<QualityLevel[]>([]);
  const [activeLevel, setActiveLevel] = useState<number>(-1);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let cancelled = false;
    let hls: HlsType | null = null;
    let networkRetries = 0;
    let mediaRetries = 0;
    let gotFirstFrame = false;

    const fail = (msg: string) => {
      if (cancelled) return;
      setErrorMsg(msg);
      setStatus("error");
    };

    const loadTimer = window.setTimeout(() => {
      if (!cancelled && !gotFirstFrame) {
        fail(
          source.iranFriendly
            ? "پاسخی از سرور پخش زنده دریافت نشد. اگر از فیلترشکن استفاده می‌کنید آن را خاموش کنید، یا سرور دیگری را امتحان کنید."
            : "اتصال به این سرور بیش از حد طول کشید. لطفاً دوباره تلاش کنید یا سرور بعدی را بزنید."
        );
      }
    }, 18_000);

    const tryPlay = () => {
      if (cancelled || !video) return;
      const p = video.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {
          if (cancelled) return;
          // مرورگرها پخش خودکار با صدا را محدود می‌کنند؛ بی‌صدا شروع می‌کنیم و دکمهٔ صدا نشان می‌دهیم
          video.muted = true;
          setMutedNotice(true);
          video.play().catch(() => {
            if (!cancelled) setStatus("paused");
          });
        });
      }
    };

    const onPlaying = () => {
      if (cancelled) return;
      gotFirstFrame = true;
      window.clearTimeout(loadTimer);
      setStatus("playing");
    };

    const onLoadedData = () => {
      if (cancelled) return;
      gotFirstFrame = true;
      window.clearTimeout(loadTimer);
    };

    const onVolumeChange = () => {
      if (!video.muted && video.volume > 0) {
        setMutedNotice(false);
      }
    };

    video.addEventListener("playing", onPlaying);
    video.addEventListener("loadeddata", onLoadedData);
    video.addEventListener("volumechange", onVolumeChange);

    const setup = async () => {
      try {
        const mod = await import("hls.js");
        const Hls = mod.default;
        if (cancelled) return;

        if (Hls.isSupported()) {
          hls = new Hls({
            enableWorker: true,
            lowLatencyMode: false,
            manifestLoadingTimeOut: 12_000,
            manifestLoadingMaxRetry: 2,
            levelLoadingTimeOut: 12_000,
            fragLoadingTimeOut: 15_000,
          });
          hlsRef.current = hls;

          hls.on(Hls.Events.MANIFEST_PARSED, (_evt, data) => {
            if (cancelled) return;
            const parsedLevels: QualityLevel[] = (data.levels || [])
              .map((lvl, idx) => ({
                index: idx,
                label: lvl.height ? `${fa(lvl.height)}p` : `کیفیت ${fa(idx + 1)}`,
              }))
              .filter(
                (v, i, arr) => arr.findIndex((x) => x.label === v.label) === i
              );
            if (parsedLevels.length > 1) {
              setLevels(parsedLevels);
            }
            tryPlay();
          });

          hls.on(Hls.Events.ERROR, (_evt, data) => {
            if (cancelled || !data.fatal || !hls) return;
            if (data.type === Hls.ErrorTypes.NETWORK_ERROR && networkRetries < 2) {
              networkRetries += 1;
              hls.startLoad();
              return;
            }
            if (data.type === Hls.ErrorTypes.MEDIA_ERROR && mediaRetries < 1) {
              mediaRetries += 1;
              hls.recoverMediaError();
              return;
            }
            window.clearTimeout(loadTimer);
            const code = data.response?.code;
            if (code === 404 || code === 403) {
              fail(
                "این سرور پخش زنده در حال حاضر از مبدأ موقتاً غیرفعال است. لطفاً سرور دیگری را انتخاب کنید."
              );
            } else {
              fail(
                "اتصال به پخش زنده برقرار نشد. ممکن است سرور مبدأ موقتاً قطع باشد یا اتصال اینترنت شما (یا فیلترشکن) مانع شود."
              );
            }
          });

          hls.loadSource(source.url);
          hls.attachMedia(video);
        } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
          // پشتیبانی بومی در سافاری و iOS
          const onNativeError = () => {
            window.clearTimeout(loadTimer);
            fail(
              "پخش این جریان زنده در حال حاضر ممکن نشد. لطفاً دوباره تلاش کنید یا سرور بعدی را امتحان کنید."
            );
          };
          video.addEventListener("error", onNativeError, { once: true });
          video.src = source.url;
          video.load();
          tryPlay();
        } else {
          window.clearTimeout(loadTimer);
          fail(
            "مرورگر شما از پخش مستقیم HLS پشتیبانی نمی‌کند. لطفاً یکی از سرورهای یوتیوب یا آپارات را انتخاب کنید."
          );
        }
      } catch {
        window.clearTimeout(loadTimer);
        fail("بارگذاری ماژول پخش‌کننده با خطا روبه‌رو شد. لطفاً دوباره تلاش کنید.");
      }
    };

    setup();

    return () => {
      cancelled = true;
      window.clearTimeout(loadTimer);
      video.removeEventListener("playing", onPlaying);
      video.removeEventListener("loadeddata", onLoadedData);
      video.removeEventListener("volumechange", onVolumeChange);
      if (hls) {
        hls.destroy();
        hls = null;
      }
      hlsRef.current = null;
      video.removeAttribute("src");
      video.load();
    };
  }, [source.url, source.iranFriendly]);

  const unmute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = false;
    if (v.volume === 0) v.volume = 0.75;
    setMutedNotice(false);
    v.play().catch(() => {});
  };

  const manualPlay = () => {
    const v = videoRef.current;
    if (!v) return;
    setStatus("loading");
    v.play()
      .then(() => setStatus("playing"))
      .catch(() => {
        v.muted = true;
        setMutedNotice(true);
        v.play()
          .then(() => setStatus("playing"))
          .catch(() => setStatus("paused"));
      });
  };

  const selectQuality = (idx: number) => {
    setActiveLevel(idx);
    if (hlsRef.current) {
      hlsRef.current.currentLevel = idx;
    }
  };

  return (
    <div className="relative h-full w-full bg-[#020f0b]">
      <video
        ref={videoRef}
        poster={shrine.image}
        controls
        playsInline
        preload="auto"
        className="h-full w-full object-contain"
      />

      {/* دکمهٔ وصل کردن صدا وقتی مرورگر بی‌صدا پخش کرده است */}
      {status === "playing" && mutedNotice && (
        <button
          type="button"
          onClick={unmute}
          className="absolute right-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-full border border-[#e9c766]/70 bg-[#04231a]/88 px-3.5 py-1.5 text-[12px] font-bold text-[#f7f2e8] shadow-lg backdrop-blur-md transition-transform hover:scale-105"
        >
          <VolumeX size={14} className="text-[#e9c766]" />
          <span>پخش بی‌صداست — برای وصل صدا بزنید</span>
          <Volume2 size={14} className="text-[#6fbfa4]" />
        </button>
      )}

      {/* انتخاب کیفیت در صورت وجود چند سطح */}
      {status === "playing" && levels.length > 1 && (
        <div className="absolute left-3 top-3 z-20">
          <select
            aria-label="کیفیت پخش"
            value={activeLevel}
            onChange={(e) => selectQuality(Number(e.target.value))}
            className="num rounded-full border border-white/25 bg-[#04231a]/82 px-2.5 py-1 text-[11px] font-bold text-[#f7f2e8] outline-none backdrop-blur-md focus:border-[#e9c766]"
          >
            <option value={-1}>کیفیت: خودکار</option>
            {levels.map((l) => (
              <option key={l.index} value={l.index}>
                {l.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* حالت در حال بارگذاری */}
      {status === "loading" && (
        <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#04231a]/65 p-6 text-center backdrop-blur-[2px]">
          <img
            src={shrine.image}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover opacity-30"
          />
          <div className="relative flex flex-col items-center">
            <Loader2 size={36} className="animate-spin text-[#e9c766]" />
            <p className="mt-3 text-[14px] font-bold text-[#f7f2e8]">
              در حال اتصال به پخش زندهٔ {shrine.name}…
            </p>
            <p className="mt-1 text-[11.5px] text-[#c2d4cc]">{source.label}</p>
          </div>
        </div>
      )}

      {/* حالت آمادهٔ پخش (اگر مرورگر پخش خودکار را کاملاً بست) */}
      {status === "paused" && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#04231a]/65 p-6 text-center backdrop-blur-[2px]">
          <button
            type="button"
            onClick={manualPlay}
            className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-l from-[#8a6e1c] via-[#c9a227] to-[#e9c766] px-7 py-3.5 text-[15px] font-extrabold text-[#061710] shadow-xl transition-transform hover:scale-105"
          >
            <Play size={18} fill="currentColor" />
            شروع پخش زنده
          </button>
        </div>
      )}

      {/* حالت خطا با گزینهٔ تلاش مجدد و تعویض سرور */}
      {status === "error" && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center overflow-y-auto bg-[#04231a]/92 p-5 text-center sm:p-8">
          <img
            src={shrine.image}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15"
          />
          <div className="relative max-w-md">
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-[#e9c766]/40 bg-[#c9a227]/15 text-[#e9c766]">
              <AlertCircle size={24} />
            </div>
            <h3 className="mt-3 text-[15.5px] font-extrabold text-[#f7f2e8]">
              پخش از این سرور در دسترس نیست
            </h3>
            <p className="mt-2 text-[12.5px] leading-6 text-[#c2d4cc]">
              {errorMsg}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              {hasNextSource && (
                <button
                  type="button"
                  onClick={onNextSource}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-l from-[#8a6e1c] via-[#c9a227] to-[#e9c766] px-5 py-2.5 text-[13px] font-extrabold text-[#061710] transition-transform hover:-translate-y-0.5"
                >
                  <ArrowLeftRight size={14} />
                  امتحان سرور بعدی
                </button>
              )}
              <button
                type="button"
                onClick={onReload}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#efe6d5]/30 bg-[#efe6d5]/10 px-4 py-2.5 text-[13px] font-bold text-[#f7f2e8] transition-colors hover:border-[#e9c766]"
              >
                <RefreshCw size={14} />
                تلاش مجدد
              </button>
              <a
                href={shrine.alharamUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-[11.5px] text-[#a9bdb4] underline-offset-4 hover:text-[#e9c766] hover:underline"
              >
                منبع AlHaramLive
                <ExternalLink size={12} />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function FrameSurface({
  shrine,
  source,
}: {
  shrine: LiveShrine;
  source: StreamSource;
}) {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setLoaded(true), 8000);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <div className="relative h-full w-full bg-[#020f0b]">
      {!loaded && (
        <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#04231a]/80 p-6 text-center">
          <img
            src={shrine.image}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover opacity-25"
          />
          <div className="relative flex flex-col items-center">
            <Loader2 size={34} className="animate-spin text-[#e9c766]" />
            <p className="mt-3 text-[13.5px] font-bold text-[#f7f2e8]">
              در حال بارگذاری پخش زندهٔ {shrine.name}…
            </p>
            <p className="mt-1 text-[11px] text-[#c2d4cc]">{source.label}</p>
          </div>
        </div>
      )}
      <iframe
        src={source.url}
        title={`پخش زنده ${shrine.name} — ${source.label}`}
        onLoad={() => setLoaded(true)}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        className="h-full w-full border-0"
      />
    </div>
  );
}

export function LivePlayer({
  shrine,
  source,
  hasNextSource,
  onNextSource,
  theater = false,
  onToggleTheater,
}: Props) {
  const [reloadKey, setReloadKey] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        setExpanded(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && expanded) {
        setExpanded(false);
      }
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
    const el = boxRef.current;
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
        /* در صورت محدودیت مرورگر/فریم، حالت تمام‌صفحهٔ داخل برنامه فعال می‌ماند */
      }
    }
  };

  const surfaceKey = `${shrine.id}::${source.id}::${source.url}::${reloadKey}`;

  return (
    <div
      ref={boxRef}
      className={
        expanded
          ? "fixed inset-0 z-[60] flex flex-col bg-[#020f0b]"
          : "overflow-hidden rounded-3xl border border-[#c9a227]/45 bg-[#04231a] shadow-[0_28px_70px_-42px_rgba(4,35,26,0.9)]"
      }
    >
      {/* نوار ابزار بالای پخش‌کننده */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[#c9a227]/25 bg-[#04231a] px-4 py-3 text-[#efe6d5] sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#ef4444]/50 bg-[#ef4444]/18 px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#fecaca]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ef4444] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#ef4444]" />
            </span>
            زنده
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-[14.5px] font-extrabold text-[#f7f2e8] sm:text-[16px]">
              {shrine.name}
            </h2>
            <p className="truncate text-[11px] text-[#9fb5ab]">
              {shrine.city}، {shrine.country} • {source.badge}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={reload}
            title="بارگذاری مجدد پخش"
            className="inline-flex items-center gap-1 rounded-full border border-[#efe6d5]/20 bg-[#efe6d5]/[0.06] px-3 py-1.5 text-[11.5px] font-bold text-[#cfe0d8] transition-colors hover:border-[#c9a227] hover:text-[#e9c766]"
          >
            <RefreshCw size={13} />
            <span className="hidden sm:inline">بارگذاری مجدد</span>
          </button>
          {onToggleTheater && !expanded && (
            <button
              type="button"
              onClick={onToggleTheater}
              className="hidden items-center gap-1 rounded-full border border-[#efe6d5]/20 bg-[#efe6d5]/[0.06] px-3 py-1.5 text-[11.5px] font-bold text-[#cfe0d8] transition-colors hover:border-[#c9a227] hover:text-[#e9c766] lg:inline-flex"
            >
              {theater ? "نمای معمولی" : "نمای عریض"}
            </button>
          )}
          <button
            type="button"
            onClick={toggleFullscreen}
            title={expanded ? "خروج از تمام‌صفحه" : "تمام‌صفحه"}
            className="inline-flex items-center gap-1 rounded-full border border-[#c9a227]/50 bg-[#c9a227]/15 px-3 py-1.5 text-[11.5px] font-bold text-[#e9c766] transition-colors hover:bg-[#c9a227]/25"
          >
            {expanded ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
            <span className="hidden sm:inline">
              {expanded ? "خروج" : "تمام‌صفحه"}
            </span>
          </button>
        </div>
      </div>

      {/* سطح ویدیو */}
      <div
        className={
          expanded
            ? "relative min-h-0 flex-1 w-full"
            : "relative aspect-video w-full"
        }
      >
        {source.kind === "hls" ? (
          <HlsSurface
            key={surfaceKey}
            shrine={shrine}
            source={source}
            hasNextSource={hasNextSource}
            onNextSource={onNextSource}
            onReload={reload}
          />
        ) : (
          <FrameSurface key={surfaceKey} shrine={shrine} source={source} />
        )}
      </div>
    </div>
  );
}
