/* موتور تاریخ و ساعت: شمسی، قمری (مطابق تقویم رسمی ایران / Time.ir)، میلادی و پنجرهٔ ماه رجب */

const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

/** تبدیل ارقام لاتین به فارسی */
export function fa(input: number | string): string {
  return String(input).replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]);
}

/** تبدیل ورودی شامل ارقام فارسی، عربی یا لاتین به عدد صحیح نامنفی (یا NaN اگر خالی باشد) */
export function parseDigits(input: string): number {
  const normalized = String(input)
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[^\d]/g, "");
  if (!normalized) return Number.NaN;
  return Number(normalized);
}

const pad2 = (n: number) => String(n).padStart(2, "0");

export const JALALI_MONTHS = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
];

export const JALALI_MONTHS_SHORT = JALALI_MONTHS;

export const HIJRI_MONTHS = [
  "محرم",
  "صفر",
  "ربیع‌الاول",
  "ربیع‌الثانی",
  "جمادی‌الاول",
  "جمادی‌الثانیه",
  "رجب",
  "شعبان",
  "رمضان",
  "شوال",
  "ذی‌القعده",
  "ذی‌الحجه",
];

export const HIJRI_MONTHS_SHORT = [
  "محرم",
  "صفر",
  "ربیع۱",
  "ربیع۲",
  "جمادی۱",
  "جمادی۲",
  "رجب",
  "شعبان",
  "رمضان",
  "شوال",
  "ذی‌القعده",
  "ذی‌الحجه",
];

export const GREGORIAN_MONTHS_FA = [
  "ژانویه",
  "فوریه",
  "مارس",
  "آوریل",
  "مه",
  "ژوئن",
  "ژوئیه",
  "اوت",
  "سپتامبر",
  "اکتبر",
  "نوامبر",
  "دسامبر",
];

export const WEEKDAYS = [
  "یکشنبه",
  "دوشنبه",
  "سه‌شنبه",
  "چهارشنبه",
  "پنجشنبه",
  "جمعه",
  "شنبه",
];

export const HIJRI_WEEKDAYS = [
  "الأحد",
  "الإثنين",
  "الثلاثاء",
  "الأربعاء",
  "الخميس",
  "الجمعة",
  "السبت",
];

export const WEEKDAYS_SHORT = ["ی", "د", "س", "چ", "پ", "ج", "ش"];

const DAY_MS = 86_400_000;
const tr = Math.trunc;
const mod = (a: number, b: number) => a - tr(a / b) * b;
const div = (a: number, b: number) => tr(a / b);

function dayIndexFromYMD(y: number, m: number, d: number): number {
  return Math.floor(Date.UTC(y, m - 1, d) / DAY_MS);
}

function dayIndex(d: Date): number {
  return dayIndexFromYMD(d.getFullYear(), d.getMonth() + 1, d.getDate());
}

function dateFromDayIndex(idx: number): Date {
  const u = new Date(idx * DAY_MS);
  // ساعت ۱۲ ظهر محلی برای جلوگیری از هرگونه خطای جابه‌جایی ساعت تابستانی
  return new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate(), 12, 0, 0);
}

/* ---------------- ساعت و منطقهٔ زمانی (ایران / محلی) ---------------- */

export type ClockZone = "tehran" | "local";
export const TEHRAN_TZ = "Asia/Tehran";

export type ZonedParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  ms: number;
  /** کلید روز به‌صورت YYYY-MM-DD در منطقهٔ زمانی انتخاب‌شده */
  key: string;
  /** تاریخ تقویمی (بدون وابستگی به ساعت نیمه‌شب) */
  date: Date;
  /** ۰ = یکشنبه ... ۶ = شنبه */
  weekday: number;
  /** بامداد / صبح / ظهر / بعدازظهر / عصر / شب */
  period: string;
  /** ثانیهٔ باقی‌مانده تا ساعت ۰۰:۰۰:۰۰ (۱۲ شب) */
  secondsUntilMidnight: number;
  /** میلی‌ثانیهٔ باقی‌مانده تا ساعت ۰۰:۰۰:۰۰ (۱۲ شب) */
  msUntilMidnight: number;
};

let tehranFmt: Intl.DateTimeFormat | null | undefined;

function getTehranFormatter(): Intl.DateTimeFormat | null {
  if (tehranFmt !== undefined) return tehranFmt;
  try {
    tehranFmt = new Intl.DateTimeFormat("en-CA", {
      timeZone: TEHRAN_TZ,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    });
  } catch {
    tehranFmt = null;
  }
  return tehranFmt;
}

export function getDayPeriod(hour: number): string {
  if (hour < 5) return "بامداد";
  if (hour < 12) return "صبح";
  if (hour < 14) return "ظهر";
  if (hour < 17) return "بعدازظهر";
  if (hour < 20) return "عصر";
  return "شب";
}

/** استخراج دقیق تاریخ و ساعت در منطقهٔ زمانی تهران (پیش‌فرض) یا دستگاه */
export function getZonedParts(
  instant: Date = new Date(),
  zone: ClockZone = "tehran"
): ZonedParts {
  let year: number;
  let month: number;
  let day: number;
  let hour: number;
  let minute: number;
  let second: number;

  if (zone === "tehran") {
    const fmt = getTehranFormatter();
    if (fmt) {
      const parts = fmt.formatToParts(instant);
      const num = (t: Intl.DateTimeFormatPartTypes) =>
        Number(parts.find((p) => p.type === t)?.value ?? 0);
      year = num("year");
      month = num("month");
      day = num("day");
      hour = num("hour") % 24;
      minute = num("minute");
      second = num("second");
    } else {
      // ایران از سال ۱۴۰۱ بدون تغییر ساعت تابستانی همواره UTC+03:30 است
      const shifted = new Date(instant.getTime() + 210 * 60 * 1000);
      year = shifted.getUTCFullYear();
      month = shifted.getUTCMonth() + 1;
      day = shifted.getUTCDate();
      hour = shifted.getUTCHours();
      minute = shifted.getUTCMinutes();
      second = shifted.getUTCSeconds();
    }
  } else {
    year = instant.getFullYear();
    month = instant.getMonth() + 1;
    day = instant.getDate();
    hour = instant.getHours();
    minute = instant.getMinutes();
    second = instant.getSeconds();
  }

  const ms = instant.getMilliseconds();
  const key = `${year}-${pad2(month)}-${pad2(day)}`;
  const date = new Date(year, month - 1, day, 12, 0, 0);
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  const elapsedSec = hour * 3600 + minute * 60 + second;
  const secondsUntilMidnight = Math.max(1, 86_400 - elapsedSec);
  const msUntilMidnight = Math.max(10, secondsUntilMidnight * 1000 - ms);

  return {
    year,
    month,
    day,
    hour,
    minute,
    second,
    ms,
    key,
    date,
    weekday,
    period: getDayPeriod(hour),
    secondsUntilMidnight,
    msUntilMidnight,
  };
}

export function formatTime(
  hour: number,
  minute: number,
  second?: number
): string {
  const base = `${fa(pad2(hour))}:${fa(pad2(minute))}`;
  return second === undefined ? base : `${base}:${fa(pad2(second))}`;
}

export function formatCountdown(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${fa(pad2(h))}:${fa(pad2(m))}:${fa(pad2(sec))}`;
}

/* ---------------- Jalali (Gregorian ↔ Persian) ---------------- */

function g2d(gy: number, gm: number, gd: number): number {
  let d =
    div((gy + div(gm - 8, 6) + 100100) * 1461, 4) +
    div(153 * mod(gm + 9, 12) + 2, 5) +
    gd -
    34840408;
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
  return d;
}

function d2g(jdn: number) {
  let j = 4 * jdn + 139361631;
  j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  const i = div(mod(j, 1461), 4) * 5 + 308;
  const gd = div(mod(i, 153), 5) + 1;
  const gm = mod(div(i, 153), 12) + 1;
  const gy = div(j, 1461) - 100100 + div(8 - gm, 6);
  return { gy, gm, gd };
}

const BREAKS = [
  -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097,
  2192, 2262, 2324, 2394, 2456, 3178,
];

function jalCal(jy: number) {
  const bl = BREAKS.length;
  const gy = jy + 621;
  let leapJ = -14;
  let jp = BREAKS[0];
  let jm = 0;
  let jump = 0;
  let i = 1;
  for (; i < bl; i += 1) {
    jm = BREAKS[i];
    jump = jm - jp;
    if (jy < jm) break;
    leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4);
    jp = jm;
  }
  let n = jy - jp;
  leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
  if (mod(jump, 33) === 4 && jump - n === 4) leapJ += 1;
  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
  const march = 20 + leapJ - leapG;
  if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33;
  let leap = mod(mod(n + 1, 33) - 1, 4);
  if (leap === -1) leap = 4;
  return { gy, march, leap };
}

function j2d(jy: number, jm: number, jd: number): number {
  const r = jalCal(jy);
  return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
}

function d2j(jdn: number) {
  const { gy } = d2g(jdn);
  let jy = gy - 621;
  const r = jalCal(jy);
  const jdn1f = g2d(r.gy, 3, r.march);
  let k = jdn - jdn1f;
  if (k >= 0) {
    if (k <= 185) {
      return { jy, jm: 1 + div(k, 31), jd: mod(k, 31) + 1 };
    }
    k -= 186;
  } else {
    jy -= 1;
    k += 179;
    if (r.leap === 1) k += 1;
  }
  return { jy, jm: 7 + div(k, 30), jd: mod(k, 30) + 1 };
}

export type JalaliDate = { y: number; m: number; d: number };

export function toJalali(date: Date): JalaliDate {
  const jdn = g2d(date.getFullYear(), date.getMonth() + 1, date.getDate());
  const { jy, jm, jd } = d2j(jdn);
  return { y: jy, m: jm, d: jd };
}

export function fromJalali(y: number, m: number, d: number): Date {
  const jdn = j2d(y, m, d);
  const { gy, gm, gd } = d2g(jdn);
  return new Date(gy, gm - 1, gd, 12, 0, 0);
}

export function jalaliDaysInMonth(y: number, m: number): number {
  return m <= 6 ? 31 : m <= 11 ? 30 : jalCal(y).leap === 0 ? 30 : 29;
}

/* ---------------- Hijri (مطابق تقویم رسمی ایران / Time.ir) ---------------- */

export type HijriDate = { y: number; m: number; d: number };

/**
 * آغاز ماه‌های قمری مطابق تقویم رسمی ایران (مرکز تقویم مؤسسهٔ ژئوفیزیک دانشگاه تهران و Time.ir).
 * رجب ۱۴۴۸: ۱ رجب = جمعه ۲۰ آذر ۱۴۰۵ (2026-12-11)، ۳۰ رجب = شنبه ۱۹ دی ۱۴۰۵ (2027-01-09)،
 * بنابراین دوشنبه ۲۳ آذر ۱۴۰۵ = ۴ رجب ۱۴۴۸ و سه‌شنبه ۲۴ آذر ۱۴۰۵ = ۵ رجب ۱۴۴۸.
 * ردیف آخر (۱۴۴۸/۱۱/۰۱) صرفاً مرز پایان شوال ۱۴۴۸ است و دقیقاً به تقویم islamic-civil متصل می‌شود.
 */
const IRAN_HIJRI_ANCHORS: ReadonlyArray<{
  hy: number;
  hm: number;
  start: number;
}> = (
  [
    [1447, 6, 2025, 11, 22], // ۱ جمادی‌الثانیه ۱۴۴۷ = ۱ آذر ۱۴۰۴ (۳۰ روز — اتصال پیوسته به islamic-civil)
    [1447, 7, 2025, 12, 22], // ۱ رجب ۱۴۴۷ = ۱ دی ۱۴۰۴ (۳۰ روز)
    [1447, 8, 2026, 1, 21], // ۱ شعبان ۱۴۴۷ = ۱ بهمن ۱۴۰۴ (۲۹ روز)
    [1447, 9, 2026, 2, 19], // ۱ رمضان ۱۴۴۷ = ۳۰ بهمن ۱۴۰۴ (۳۰ روز)
    [1447, 10, 2026, 3, 21], // ۱ شوال ۱۴۴۷ = ۱ فروردین ۱۴۰۵ (۲۹ روز)
    [1447, 11, 2026, 4, 19], // ۱ ذی‌القعده ۱۴۴۷ = ۳۰ فروردین ۱۴۰۵ (۲۹ روز)
    [1447, 12, 2026, 5, 18], // ۱ ذی‌الحجه ۱۴۴۷ = ۲۸ اردیبهشت ۱۴۰۵ (۲۹ روز)
    [1448, 1, 2026, 6, 16], // ۱ محرم ۱۴۴۸ = ۲۶ خرداد ۱۴۰۵ (۳۰ روز)
    [1448, 2, 2026, 7, 16], // ۱ صفر ۱۴۴۸ = ۲۵ تیر ۱۴۰۵ (۲۹ روز)
    [1448, 3, 2026, 8, 14], // ۱ ربیع‌الاول ۱۴۴۸ = ۲۳ مرداد ۱۴۰۵ (۳۰ روز)
    [1448, 4, 2026, 9, 13], // ۱ ربیع‌الثانی ۱۴۴۸ = ۲۲ شهریور ۱۴۰۵ (۲۹ روز)
    [1448, 5, 2026, 10, 12], // ۱ جمادی‌الاول ۱۴۴۸ = ۲۰ مهر ۱۴۰۵ (۳۰ روز)
    [1448, 6, 2026, 11, 11], // ۱ جمادی‌الثانیه ۱۴۴۸ = ۲۰ آبان ۱۴۰۵ (۳۰ روز)
    [1448, 7, 2026, 12, 11], // ۱ رجب ۱۴۴۸ = ۲۰ آذر ۱۴۰۵ (۳۰ روز) — Time.ir
    [1448, 8, 2027, 1, 10], // ۱ شعبان ۱۴۴۸ = ۲۰ دی ۱۴۰۵ (۲۹ روز) — Time.ir
    [1448, 9, 2027, 2, 8], // ۱ رمضان ۱۴۴۸ = ۱۹ بهمن ۱۴۰۵ (۳۰ روز) — Time.ir
    [1448, 10, 2027, 3, 10], // ۱ شوال ۱۴۴۸ = ۱۹ اسفند ۱۴۰۵ (۲۹ روز) — Time.ir
    [1448, 11, 2027, 4, 8], // مرز اتصال به تقویم جدولی (islamic-civil)
  ] as const
).map(([hy, hm, gy, gm, gd]) => ({
  hy,
  hm,
  start: dayIndexFromYMD(gy, gm, gd),
}));

const FIRST_ANCHOR = IRAN_HIJRI_ANCHORS[0].start;
const LAST_ANCHOR = IRAN_HIJRI_ANCHORS[IRAN_HIJRI_ANCHORS.length - 1].start;

/** الگوریتم تبدیل جدولی هجری قمری (islamic-civil / مبدأ جمعه ۱۶ ژوئیه ۶۲۲) برای سال‌های خارج از جدول رسمی */
function gregToJdn(y: number, m: number, d: number): number {
  const a = Math.floor((14 - m) / 12);
  const yy = y + 4800 - a;
  const mm = m + 12 * a - 3;
  return (
    d +
    Math.floor((153 * mm + 2) / 5) +
    365 * yy +
    Math.floor(yy / 4) -
    Math.floor(yy / 100) +
    Math.floor(yy / 400) -
    32045
  );
}

function jdnToHijriCivil(jdn: number): HijriDate {
  let l = jdn - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
    Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l =
    l -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const m = Math.floor((24 * l) / 709);
  const d = l - Math.floor((709 * m) / 24);
  const y = 30 * n + j - 30;
  return { y, m, d };
}

function hijriFromDayIndex(idx: number): HijriDate {
  if (idx >= FIRST_ANCHOR && idx < LAST_ANCHOR) {
    for (let i = IRAN_HIJRI_ANCHORS.length - 2; i >= 0; i--) {
      const a = IRAN_HIJRI_ANCHORS[i];
      if (idx >= a.start) {
        return { y: a.hy, m: a.hm, d: idx - a.start + 1 };
      }
    }
  }
  const u = new Date(idx * DAY_MS);
  return jdnToHijriCivil(
    gregToJdn(u.getUTCFullYear(), u.getUTCMonth() + 1, u.getUTCDate())
  );
}

/**
 * تاریخ قمریِ یک روز مشخص مطابق تقویم رسمی ایران (Time.ir).
 * با `offsetDays` می‌توان در صورت تفاوت رؤیت هلال، ۱ یا ۲ روز جلو/عقب برد.
 */
export function toHijri(date: Date, offsetDays = 0): HijriDate {
  const safeOffset = Number.isFinite(offsetDays) ? Math.trunc(offsetDays) : 0;
  return hijriFromDayIndex(dayIndex(date) + safeOffset);
}

/** معادل میلادیِ یک روز قمری — جستجوی دودویی روی اندیس صحیح روز (بدون خطای منطقهٔ زمانی) */
export function fromHijri(
  hy: number,
  hm: number,
  hd: number,
  offsetDays = 0
): Date {
  const safeOffset = Number.isFinite(offsetDays) ? Math.trunc(offsetDays) : 0;
  const anchor = IRAN_HIJRI_ANCHORS.find((a) => a.hy === hy && a.hm === hm);
  if (anchor && anchor.start < LAST_ANCHOR) {
    return dateFromDayIndex(anchor.start + (hd - 1) - safeOffset);
  }

  const target = hy * 10000 + hm * 100 + hd;
  const hKey = (h: HijriDate) => h.y * 10000 + h.m * 100 + h.d;
  let lo = dayIndexFromYMD(2015, 1, 1);
  let hi = dayIndexFromYMD(2045, 1, 1);
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (hKey(hijriFromDayIndex(mid)) < target) lo = mid + 1;
    else hi = mid;
  }
  return dateFromDayIndex(lo - safeOffset);
}

export const HIJRI_EPOCH_JDN = 1948440;

/* ---------------- پنجرهٔ ماه رجب ---------------- */

export type RajabMode = "auto" | "manual";

export type RajabSettings = {
  mode: RajabMode;
  /** در حالت دستی: تاریخ میلادیِ آغاز (YYYY-MM-DD) */
  manualStart: string;
  /** در حالت دستی: طول ماه (۲۹ یا ۳۰) */
  manualLength: number;
  /** در حالت خودکار: اصلاح رؤیت هلال نسبت به تقویم رسمی ایران (-۲ تا +۲ روز) */
  hijriOffset?: number;
};

export type RajabWindow = {
  status: "before" | "active" | "after";
  /** روز ۱ تا totalDays؛ ۰ یعنی هنوز شروع نشده */
  currentDay: number;
  totalDays: number;
  /** تعداد روزهای کاملِ سپری‌شده پیش از امروز */
  elapsed: number;
  /** تعداد روزهای باقی‌مانده (با احتساب امروز در حین ماه) */
  remaining: number;
  /** تعداد روزهای باقی‌مانده پس از امروز */
  remainingAfterToday: number;
  /** نسبت پیشرفت تقویمی ماه (۰ تا ۱) */
  progress: number;
  start: Date;
  end: Date;
  hijriYear: number;
};

function buildWindow(
  now: Date,
  start: Date,
  totalDays: number,
  hijriYear: number
): RajabWindow {
  const diff = dayIndex(now) - dayIndex(start);
  const rawDay = diff + 1;
  const status: RajabWindow["status"] =
    rawDay < 1 ? "before" : rawDay > totalDays ? "after" : "active";
  const clamped = Math.min(Math.max(rawDay, 0), totalDays);
  const elapsed = Math.min(Math.max(diff, 0), totalDays);
  const remaining = Math.max(totalDays - elapsed, 0);
  const remainingAfterToday =
    status === "before"
      ? totalDays
      : status === "after"
        ? 0
        : Math.max(totalDays - rawDay, 0);
  const progress =
    status === "before"
      ? 0
      : status === "after"
        ? 1
        : Math.min(rawDay / totalDays, 1);

  return {
    status,
    currentDay: status === "active" ? rawDay : clamped,
    totalDays,
    elapsed,
    remaining,
    remainingAfterToday,
    progress,
    start,
    end: addDays(start, totalDays - 1),
    hijriYear,
  };
}

export function getRajabWindow(now: Date, s: RajabSettings): RajabWindow {
  const offset = s.hijriOffset ?? 0;

  if (s.mode === "manual") {
    const [y, m, d] = (s.manualStart || "").split("-").map(Number);
    const h = toHijri(now, offset);
    const start =
      y && m && d ? new Date(y, m - 1, d, 12, 0, 0) : fromHijri(h.y, 7, 1, offset);
    const totalDays = s.manualLength === 29 ? 29 : 30;
    return buildWindow(now, start, totalDays, h.y);
  }

  const h = toHijri(now, offset);
  const hy = h.y;
  const start = fromHijri(hy, 7, 1, offset);
  const nextMonth = fromHijri(hy, 8, 1, offset);
  const totalDays = Math.max(
    29,
    Math.min(30, Math.round(dayIndex(nextMonth) - dayIndex(start)))
  );
  return buildWindow(now, start, totalDays, hy);
}

/* ---------------- قالب‌بندی ---------------- */

export function keyOf(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function fromKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y || 2026, (m || 1) - 1, d || 1, 12, 0, 0);
}

export function formatJalali(date: Date, withWeekday = false): string {
  const j = toJalali(date);
  const base = `${fa(j.d)} ${JALALI_MONTHS[j.m - 1]} ${fa(j.y)}`;
  return withWeekday ? `${WEEKDAYS[date.getDay()]} ${base}` : base;
}

export function formatJalaliShort(date: Date): string {
  const j = toJalali(date);
  return `${fa(j.d)} ${JALALI_MONTHS_SHORT[j.m - 1]}`;
}

export function formatJalaliNumeric(date: Date): string {
  const j = toJalali(date);
  return `${fa(j.y)}/${fa(pad2(j.m))}/${fa(pad2(j.d))}`;
}

export function formatHijri(date: Date, offsetDays = 0): string {
  const h = toHijri(date, offsetDays);
  return `${fa(h.d)} ${HIJRI_MONTHS[h.m - 1]} ${fa(h.y)} ه‍.ق`;
}

export function formatHijriNumeric(date: Date, offsetDays = 0): string {
  const h = toHijri(date, offsetDays);
  return `${fa(h.y)}/${fa(pad2(h.m))}/${fa(pad2(h.d))}`;
}

export function formatGregorian(date: Date): string {
  return `${fa(date.getDate())} ${GREGORIAN_MONTHS_FA[date.getMonth()]} ${fa(date.getFullYear())}`;
}

export function formatGregorianNumeric(date: Date): string {
  return keyOf(date);
}

export function addDays(date: Date, n: number): Date {
  return dateFromDayIndex(dayIndex(date) + n);
}

export function todayKey(
  zone: ClockZone = "tehran",
  instant: Date = new Date()
): string {
  return getZonedParts(instant, zone).key;
}

/** امروز در ماه رجب است؟ */
export function isRajabToday(now: Date, s: RajabSettings): boolean {
  return getRajabWindow(now, s).status === "active";
}
