"use client";

/* ساعت زندهٔ دقیق (هماهنگ با مرز ثانیه و تغییر خودکار روز در ساعت ۰۰:۰۰:۰۰) */

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, Clock, Sparkles, X } from "lucide-react";
import {
  fa,
  formatCountdown,
  formatGregorian,
  formatHijri,
  formatHijriNumeric,
  formatJalali,
  formatJalaliNumeric,
  fromKey,
  getZonedParts,
  type ClockZone,
  type ZonedParts,
} from "@/lib/dates";
import { useStore } from "@/lib/store";

const pad2 = (n: number) => String(n).padStart(2, "0");

/** هوک ساعت زنده که دقیقاً روی آغاز هر ثانیه به‌روز می‌شود و هنگام بازگشت به تب همگام می‌گردد */
export function useLiveClock(zone: ClockZone): ZonedParts | null {
  const [parts, setParts] = useState<ZonedParts | null>(null);

  useEffect(() => {
    let timer: number | undefined;
    let active = true;

    const tick = () => {
      if (!active) return;
      const now = new Date();
      setParts(getZonedParts(now, zone));
      const delay = 1000 - now.getMilliseconds() + 12;
      timer = window.setTimeout(tick, delay);
    };

    const onWake = () => {
      if (!active) return;
      if (timer !== undefined) window.clearTimeout(timer);
      tick();
    };

    // اجرای اولین تیک در کلاینت پس از mount (بدون خطای hydration)
    timer = window.setTimeout(tick, 0);
    window.addEventListener("focus", onWake);
    document.addEventListener("visibilitychange", onWake);

    return () => {
      active = false;
      if (timer !== undefined) window.clearTimeout(timer);
      window.removeEventListener("focus", onWake);
      document.removeEventListener("visibilitychange", onWake);
    };
  }, [zone]);

  return parts;
}

/** ساعت جمع‌وجور در نوار بالای سایت */
export function HeaderClock({ className = "" }: { className?: string }) {
  const { store } = useStore();
  const zone = store.settings.clockZone ?? "tehran";
  const offset = store.settings.rajab.hijriOffset ?? 0;
  const parts = useLiveClock(zone);

  const title = parts
    ? `${formatJalali(parts.date, true)} • ${formatHijri(parts.date, offset)} • ${
        zone === "tehran" ? "ساعت رسمی ایران" : "ساعت دستگاه"
      }`
    : "ساعت زنده";

  return (
    <div
      title={title}
      aria-label={title}
      className={`items-center gap-1.5 rounded-full border border-[#c9a227]/40 bg-[var(--panel)] px-2.5 py-1.5 text-[12px] font-bold text-[var(--fg)] ${className}`}
    >
      <span className="relative flex h-2 w-2 shrink-0">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#1e8b6a] opacity-60" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-[#1e8b6a]" />
      </span>
      <span
        dir="ltr"
        className="num tracking-wider text-[12px] font-extrabold leading-none"
      >
        {parts ? (
          <>
            {fa(pad2(parts.hour))}
            <span className="mx-[1px] text-[#c9a227]">:</span>
            {fa(pad2(parts.minute))}
            <span className="mx-[1px] text-[#c9a227]">:</span>
            <span className="text-[#8a6e1c] dark:text-[#e9c766]">
              {fa(pad2(parts.second))}
            </span>
          </>
        ) : (
          "--:--:--"
        )}
      </span>
    </div>
  );
}

/** کارت ساعت زنده و تاریخ دقیق سه‌گانه در صفحهٔ اصلی (Hero) */
export function HeroClockCard() {
  const { store } = useStore();
  const zone = store.settings.clockZone ?? "tehran";
  const offset = store.settings.rajab.hijriOffset ?? 0;
  const parts = useLiveClock(zone);

  if (!parts) {
    return (
      <div className="mt-6 h-[112px] w-full max-w-xl animate-pulse rounded-2xl border border-[#c9a227]/25 bg-[#04231a]/55" />
    );
  }

  return (
    <div className="mt-6 max-w-xl overflow-hidden rounded-2xl border border-[#c9a227]/40 bg-[#04231a]/72 px-4 py-3.5 backdrop-blur-xl sm:px-5 sm:py-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#c9a227]/40 bg-[#c9a227]/12 text-[#e9c766]">
            <Clock size={18} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span
                dir="ltr"
                className="num text-[clamp(1.45rem,3vw,1.95rem)] font-extrabold leading-none tracking-wider text-[#f7f2e8]"
              >
                {fa(pad2(parts.hour))}
                <span className="mx-0.5 text-[#e9c766]">:</span>
                {fa(pad2(parts.minute))}
                <span className="mx-0.5 text-[#e9c766]">:</span>
                <span className="text-[#e9c766]">{fa(pad2(parts.second))}</span>
              </span>
              <span className="rounded-full border border-[#e9c766]/35 bg-[#c9a227]/15 px-2 py-0.5 text-[10.5px] font-bold text-[#f2dd9b]">
                {parts.period}
              </span>
            </div>
            <div className="mt-1 text-[10.5px] text-[#9fb5ab]">
              {zone === "tehran"
                ? "ساعت رسمی ایران (تهران) • تغییر خودکار روز در ۰۰:۰۰"
                : "ساعت محلی دستگاه • تغییر خودکار روز در ۰۰:۰۰"}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#efe6d5]/12 bg-[#efe6d5]/[0.05] px-3 py-1.5 text-right">
          <div className="text-[10px] text-[#9fb5ab]">تا آغاز روز بعد</div>
          <div
            dir="ltr"
            className="num mt-0.5 text-left text-[13px] font-extrabold text-[#6fbfa4]"
          >
            {formatCountdown(parts.secondsUntilMidnight)}
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 border-t border-[#efe6d5]/12 pt-2.5 text-[12.5px] text-[#d5e3dc]">
        <span className="inline-flex items-center gap-1.5 font-bold text-[#f7f2e8]">
          <CalendarDays size={13} className="text-[#e9c766]" />
          {formatJalali(parts.date, true)}
        </span>
        <span className="h-3 w-px bg-[#a9bdb4]/35" />
        <span className="font-bold text-[#e9c766]">
          {formatHijri(parts.date, offset)}
        </span>
        <span className="h-3 w-px bg-[#a9bdb4]/35" />
        <span className="text-[#a9bdb4]">{formatGregorian(parts.date)}</span>
      </div>
    </div>
  );
}

/** ستون ساعت زنده برای سربرگ صفحات داخلی (روزانه، ذکرهای خاص، ذکرهای دلخواه) */
export function PageClockBadge() {
  const { store } = useStore();
  const zone = store.settings.clockZone ?? "tehran";
  const parts = useLiveClock(zone);

  return (
    <div>
      <div className="text-[11px]">
        {zone === "tehran" ? "ساعت ایران" : "ساعت"}
      </div>
      <div
        dir="ltr"
        className="num mt-1 text-right text-[14px] font-extrabold tracking-wider text-[#6fbfa4]"
      >
        {parts
          ? `${fa(pad2(parts.hour))}:${fa(pad2(parts.minute))}:${fa(pad2(parts.second))}`
          : "--:--:--"}
      </div>
    </div>
  );
}

/** نوار ساعت و تاریخ دقیق امروز در صفحهٔ تقویم */
export function CalendarClockBanner() {
  const { store } = useStore();
  const zone = store.settings.clockZone ?? "tehran";
  const offset = store.settings.rajab.hijriOffset ?? 0;
  const parts = useLiveClock(zone);

  if (!parts) {
    return (
      <div className="mt-6 h-24 w-full animate-pulse rounded-3xl border border-[var(--line)] bg-[var(--panel)]" />
    );
  }

  return (
    <div className="relative mt-6 overflow-hidden rounded-3xl border border-[#c9a227]/40 bg-gradient-to-bl from-[#073b2c] via-[#0b2a22] to-[#04231a] px-5 py-5 text-[#efe6d5] sm:px-7">
      <div className="tile-pattern pointer-events-none absolute inset-0 opacity-[0.09]" />
      <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-4">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-[#e9c766]/40 bg-[#c9a227]/15 text-[#e9c766]">
            <Clock size={22} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                dir="ltr"
                className="num text-[clamp(1.6rem,3.5vw,2.2rem)] font-extrabold leading-none tracking-wider text-[#f7f2e8]"
              >
                {fa(pad2(parts.hour))}
                <span className="mx-0.5 text-[#e9c766]">:</span>
                {fa(pad2(parts.minute))}
                <span className="mx-0.5 text-[#e9c766]">:</span>
                <span className="text-[#e9c766]">{fa(pad2(parts.second))}</span>
              </span>
              <span className="rounded-full border border-[#e9c766]/35 bg-[#c9a227]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#f2dd9b]">
                {parts.period}
              </span>
            </div>
            <div className="mt-1.5 text-[11px] text-[#a9bdb4]">
              {zone === "tehran" ? "ساعت رسمی ایران (تهران)" : "ساعت محلی دستگاه"}{" "}
              • تا روز بعد:{" "}
              <span dir="ltr" className="num font-bold text-[#6fbfa4]">
                {formatCountdown(parts.secondsUntilMidnight)}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-4">
          <div className="rounded-2xl border border-[#efe6d5]/12 bg-[#efe6d5]/[0.05] px-4 py-2.5">
            <div className="text-[10.5px] text-[#a9bdb4]">تاریخ خورشیدی</div>
            <div className="mt-0.5 text-[13.5px] font-extrabold text-[#f7f2e8]">
              {formatJalali(parts.date, true)}
            </div>
            <div className="num text-[11px] text-[#9fb5ab]">
              {formatJalaliNumeric(parts.date)}
            </div>
          </div>
          <div className="rounded-2xl border border-[#c9a227]/35 bg-[#c9a227]/[0.1] px-4 py-2.5">
            <div className="text-[10.5px] text-[#f2dd9b]">
              تاریخ قمری (رسمی ایران)
            </div>
            <div className="mt-0.5 text-[13.5px] font-extrabold text-[#e9c766]">
              {formatHijri(parts.date, offset)}
            </div>
            <div className="num text-[11px] text-[#d5e3dc]">
              {formatHijriNumeric(parts.date, offset)}
            </div>
          </div>
          <div className="rounded-2xl border border-[#efe6d5]/12 bg-[#efe6d5]/[0.05] px-4 py-2.5">
            <div className="text-[10.5px] text-[#a9bdb4]">تاریخ میلادی</div>
            <div className="mt-0.5 text-[13.5px] font-extrabold text-[#f7f2e8]">
              {formatGregorian(parts.date)}
            </div>
            <div dir="ltr" className="num text-right text-[11px] text-[#9fb5ab]">
              {parts.key}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** اعلان ملایم هنگام رسیدن ساعت به ۱۲ شب (۰۰:۰۰) و آغاز روز جدید */
export function MidnightNotice() {
  const { store, dayRolloverKey, dismissDayRollover } = useStore();
  const offset = store.settings.rajab.hijriOffset ?? 0;

  useEffect(() => {
    if (!dayRolloverKey) return;
    const id = window.setTimeout(dismissDayRollover, 12_000);
    return () => window.clearTimeout(id);
  }, [dayRolloverKey, dismissDayRollover]);

  const d = dayRolloverKey ? fromKey(dayRolloverKey) : null;

  return (
    <AnimatePresence>
      {d && (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-md rounded-2xl border border-[#c9a227]/65 bg-[#04231a]/95 p-4 text-[#efe6d5] shadow-2xl backdrop-blur-xl sm:left-6 sm:right-auto sm:mx-0"
        >
          <div className="flex items-start gap-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#c9a227]/20 text-[#e9c766]">
              <Sparkles size={17} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[13.5px] font-extrabold text-[#e9c766]">
                روز جدید آغاز شد (ساعت ۰۰:۰۰)
              </div>
              <div className="mt-1 text-[12.5px] font-bold text-[#f7f2e8]">
                {formatJalali(d, true)} • {formatHijri(d, offset)}
              </div>
              <p className="mt-1 text-[11.5px] leading-5 text-[#a9bdb4]">
                شمارنده‌های امروز از نو آماده شدند و اطلاعات روز قبل در تاریخچه
                محفوظ ماند.
              </p>
            </div>
            <button
              type="button"
              onClick={dismissDayRollover}
              aria-label="بستن اعلان"
              className="rounded-full p-1 text-[#a9bdb4] hover:text-[#f7f2e8]"
            >
              <X size={15} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
