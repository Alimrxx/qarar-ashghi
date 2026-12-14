/* موتور تاریخ: شمسی، قمری و محاسبهٔ پنجرهٔ ماه رجب */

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

export const JALALI_MONTHS_SHORT = [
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

export const HIJRI_MONTHS = [
  "محرم",
  "صفر",
  "ربیع‌الاول",
  "ربیع‌الثانی",
  "جمادی‌الاول",
  "جمادی‌الثانی",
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

export const WEEKDAYS = [
  "یکشنبه",
  "دوشنبه",
  "سه‌شنبه",
  "چهارشنبه",
  "پنجشنبه",
  "جمعه",
  "شنبه",
];

export const WEEKDAYS_SHORT = ["ی", "د", "س", "چ", "پ", "ج", "ش"];

const tr = Math.trunc;
const mod = (a: number, b: number) => a - tr(a / b) * b;
const div = (a: number, b: number) => tr(a / b);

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
  return new Date(gy, gm - 1, gd);
}

export function jalaliDaysInMonth(y: number, m: number): number {
  return m <= 6 ? 31 : m <= 11 ? 30 : jalCal(y).leap === 1 ? 30 : 29;
}

/* ---------------- Hijri ---------------- */

export type HijriDate = { y: number; m: number; d: number };

const intlCache = new Map<string, Intl.DateTimeFormat>();

function getFormatter(cal: string): Intl.DateTimeFormat | null {
  const cached = intlCache.get(cal);
  if (cached) return cached;
  try {
    const fmt = new Intl.DateTimeFormat(`en-u-ca-${cal}-nu-latn`, {
      year: "numeric",
      month: "numeric",
      day: "numeric",
    });
    intlCache.set(cal, fmt);
    return fmt;
  } catch {
    return null;
  }
}

function hijriFromIntl(date: Date): HijriDate | null {
  for (const cal of ["islamic-umalqura", "islamic"]) {
    try {
      const fmt = getFormatter(cal);
      if (!fmt) continue;
      const parts = fmt.formatToParts(date);
      const get = (t: string) =>
        Number(parts.find((p) => p.type === t)?.value.replace(/\D/g, ""));
      const y = get("year");
      const m = get("month");
      const d = get("day");
      if (y && m && d) return { y, m, d };
    } catch {
      /* ICU ناقص — به الگوریتم جدولی برمی‌گردیم */
    }
  }
  return null;
}

/** الگوریتم تبدیل جدولی (civil/tabular) به‌عنوان پشتیبان */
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

function jdnToGreg(jdn: number) {
  let l = jdn + 68569;
  const n = Math.floor((4 * l) / 146097);
  l = l - Math.floor((146097 * n + 3) / 4);
  const i = Math.floor((4000 * (l + 1)) / 1461001);
  l = l - Math.floor((1461 * i) / 4) + 31;
  const j = Math.floor((80 * l) / 2447);
  const d = l - Math.floor((2447 * j) / 80);
  l = Math.floor(j / 11);
  const m = j + 2 - 12 * l;
  const y = 100 * (n - 49) + i + l;
  return { y, m, d };
}

function jdnToHijriTabular(jdn: number): HijriDate {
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

function hijriTabular(date: Date): HijriDate {
  return jdnToHijriTabular(
    gregToJdn(date.getFullYear(), date.getMonth() + 1, date.getDate())
  );
}

/** تاریخ قمریِ یک روز مشخص (بدون ساعت) */
export function toHijri(date: Date): HijriDate {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  return hijriFromIntl(d) ?? hijriTabular(d);
}

/** معادل میلادیِ یک روز قمری — با جستجوی دودویی روی روزها */
export function fromHijri(hy: number, hm: number, hd: number): Date {
  const target = hy * 10000 + hm * 100 + hd;
  const key = (h: HijriDate) => h.y * 10000 + h.m * 100 + h.d;
  let lo = Date.UTC(2018, 0, 1);
  let hi = Date.UTC(2038, 0, 1);
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    const d = new Date(mid);
    const h = toHijri(d);
    if (key(h) < target) lo = mid + 1;
    else hi = mid;
  }
  const res = new Date(lo);
  return new Date(res.getUTCFullYear(), res.getUTCMonth(), res.getUTCDate());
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
};

export type RajabWindow = {
  status: "before" | "active" | "after";
  /** روز ۱ تا totalDays؛ ۰ یعنی هنوز شروع نشده */
  currentDay: number;
  totalDays: number;
  elapsed: number;
  remaining: number;
  progress: number;
  start: Date;
  end: Date;
  hijriYear: number;
};

const DAY = 86400000;

function dayIndex(d: Date) {
  return Math.floor(
    Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY
  );
}

export function getRajabWindow(now: Date, s: RajabSettings): RajabWindow {
  if (s.mode === "manual") {
    const [y, m, d] = s.manualStart.split("-").map(Number);
    const start =
      y && m && d
        ? new Date(y, m - 1, d)
        : fromJalali(toJalali(now).y, 1, 1);
    const totalDays = s.manualLength === 29 ? 29 : 30;
    const diff = dayIndex(now) - dayIndex(start);
    const currentDay = diff + 1;
    const status =
      currentDay < 1 ? "before" : currentDay > totalDays ? "after" : "active";
    const clamped = Math.min(Math.max(currentDay, 0), totalDays);
    return {
      status,
      currentDay: status === "active" ? currentDay : clamped,
      totalDays,
      elapsed: Math.min(Math.max(diff, 0), totalDays),
      remaining: Math.max(totalDays - Math.max(diff, 0), 0),
      progress: Math.min(Math.max(diff, 0) / totalDays, 1),
      start,
      end: new Date(
        start.getFullYear(),
        start.getMonth(),
        start.getDate() + totalDays - 1
      ),
      hijriYear: toHijri(now).y,
    };
  }

  const h = toHijri(now);
  let hy = h.y;
  let status: RajabWindow["status"] = "active";

  if (h.m > 7) {
    hy = h.y;
    status = "after";
  } else if (h.m < 7) {
    hy = h.y;
    status = "before";
  }

  const start = fromHijri(hy, 7, 1);
  const nextMonth = fromHijri(hy, 8, 1);
  const totalDays = Math.round(dayIndex(nextMonth) - dayIndex(start));
  const diff = dayIndex(now) - dayIndex(start);
  const currentDay = diff + 1;
  const clamped = Math.min(Math.max(currentDay, 0), totalDays);

  return {
    status,
    currentDay: status === "active" ? currentDay : clamped,
    totalDays,
    elapsed: Math.min(Math.max(diff, 0), totalDays),
    remaining: Math.max(totalDays - Math.max(diff, 0), 0),
    progress: Math.min(Math.max(diff, 0) / totalDays, 1),
    start,
    end: new Date(
      start.getFullYear(),
      start.getMonth(),
      start.getDate() + totalDays - 1
    ),
    hijriYear: hy,
  };
}

/* ---------------- قالب‌بندی ---------------- */

export function keyOf(date: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

export function fromKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function formatJalali(date: Date, withWeekday = false): string {
  const j = toJalali(date);
  const base = `${fa(j.d)} ${JALALI_MONTHS[j.m - 1]} ${fa(j.y)}`;
  return withWeekday
    ? `${WEEKDAYS[date.getDay()]} ${fa(j.d)} ${JALALI_MONTHS[j.m - 1]} ${fa(j.y)}`
    : base;
}

export function formatJalaliShort(date: Date): string {
  const j = toJalali(date);
  return `${fa(j.d)} ${JALALI_MONTHS_SHORT[j.m - 1]}`;
}

export function formatHijri(date: Date): string {
  const h = toHijri(date);
  return `${fa(h.d)} ${HIJRI_MONTHS[h.m - 1]} ${fa(h.y)} ه‍.ق`;
}

export function formatGregorian(date: Date): string {
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(date);
  } catch {
    return formatJalali(date);
  }
}

export function addDays(date: Date, n: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

export function todayKey(): string {
  return keyOf(new Date());
}

/** امروز بین ماه رجب است؟ */
export function isRajabToday(now: Date, s: RajabSettings): boolean {
  return getRajabWindow(now, s).status === "active";
}
