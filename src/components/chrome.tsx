"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { Download, Menu, X, Moon, Sun } from "lucide-react";
import { useStore } from "@/lib/store";
import { fa, fromKey, toJalali } from "@/lib/dates";
import { APP_VERSION, APP_VERSION_TAG } from "@/lib/live-shrines";
import { HeaderClock, MidnightNotice } from "./live-clock";

export type NavItem = {
  href: string;
  label: string;
  midLabel: string;
  shortLabel: string;
  live?: boolean;
};

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "ماه رجب", midLabel: "ماه رجب", shortLabel: "ماه رجب" },
  { href: "/roozane", label: "روزانه ماه رجب", midLabel: "روزانه", shortLabel: "روزانه" },
  { href: "/zekrhaye-khas", label: "ذکرهای خاص", midLabel: "ذکرهای خاص", shortLabel: "ذکر خاص" },
  { href: "/zekrhaye-delkhah", label: "ذکرهای دلخواه", midLabel: "ذکرهای دلخواه", shortLabel: "ذکر دلخواه" },
  { href: "/ziyarat-online", label: "زیارت آنلاین", midLabel: "زیارت آنلاین", shortLabel: "زیارت آنلاین" },
  { href: "/pakhsh-zende", label: "پخش زنده", midLabel: "پخش زنده", shortLabel: "پخش زنده", live: true },
  { href: "/dastanha", label: "داستان‌ها و روایات", midLabel: "داستان‌ها", shortLabel: "داستان‌ها" },
  { href: "/taqvim", label: "تقویم و تاریخچه", midLabel: "تقویم", shortLabel: "تقویم" },
  { href: "/gozaresh", label: "گزارش پیشرفت", midLabel: "گزارش", shortLabel: "گزارش" },
  { href: "/aamal", label: "اعمال و مناسبت‌ها", midLabel: "اعمال", shortLabel: "اعمال" },
  { href: "/settings", label: "تنظیمات", midLabel: "تنظیمات", shortLabel: "تنظیمات" },
];

/** نشان هشت‌پر — نقش اسلیمیِ مربع‌وش (ربع‌الحزب) */
export function Mark({ className = "h-8 w-8" }: { className?: string }) {
  const gid = useId();
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f2dd9b" />
          <stop offset="45%" stopColor="#c9a227" />
          <stop offset="100%" stopColor="#8a6e1c" />
        </linearGradient>
      </defs>
      <path
        d="M32 3 L46 18 L61 32 L46 46 L32 61 L18 46 L3 32 L18 18 Z"
        fill="none"
        stroke={`url(#${gid})`}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M18 18 H46 V46 H18 Z"
        fill="none"
        stroke={`url(#${gid})`}
        strokeWidth="1.6"
        opacity="0.85"
      />
      <circle
        cx="32"
        cy="32"
        r="9.5"
        fill="none"
        stroke={`url(#${gid})`}
        strokeWidth="1.6"
      />
      <circle cx="32" cy="32" r="3.2" fill={`url(#${gid})`} />
    </svg>
  );
}

export function Nav() {
  const pathname = usePathname();
  const { store, ready, setSettings } = useStore();
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const dark = ready && store.settings.theme === "dark";

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        className={`relative z-50 border-b border-[var(--line)] bg-[var(--bg)]/92 backdrop-blur-xl transition-shadow duration-300 ${
          solid
            ? "shadow-[0_12px_32px_-22px_rgba(7,59,44,0.65)]"
            : "shadow-[0_4px_20px_-18px_rgba(7,59,44,0.35)]"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1560px] items-center justify-between gap-2 px-3 sm:px-4 lg:gap-2.5 lg:px-5">
          {/* لوگو — سمت راست */}
          <Link
            href="/"
            className="group flex shrink-0 items-center gap-2 lg:gap-2.5"
          >
            <Mark className="h-7 w-7 transition-transform duration-500 group-hover:rotate-45 lg:h-8 lg:w-8" />
            <span className="flex flex-col leading-none">
              <span className="text-[15px] font-extrabold tracking-tight text-[var(--fg)] lg:text-[17px]">
                قرار عاشقی
              </span>
              <span className="mt-0.5 hidden text-[9.5px] tracking-[0.2em] text-[#c9a227] sm:block">
                MAH-E-RAJAB
              </span>
            </span>
          </Link>

          {/* منوی اصلی وسط — بدون نیاز به منوی سه‌خطی در تبلت، لپ‌تاپ و دسکتاپ */}
          <nav
            aria-label="منوی اصلی"
            className="no-scrollbar mx-auto hidden min-w-0 items-center gap-0.5 overflow-x-auto rounded-full border border-[var(--line)] bg-[var(--panel)] px-1.5 py-1 md:flex xl:gap-1"
          >
            {NAV_ITEMS.map((it) => {
              const active =
                it.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(it.href);
              return (
                <Link
                  key={it.href}
                  href={it.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-1.5 py-1.5 text-[11px] transition-all duration-200 lg:px-2 lg:text-[11.5px] xl:px-2.5 xl:text-[12px] 2xl:px-2.5 2xl:text-[12.5px] ${
                    active
                      ? "bg-[#c9a227]/16 font-bold text-[#073b2c] shadow-[inset_0_0_0_1px_rgba(201,162,39,0.5)] dark:text-[#e9c766]"
                      : "font-medium text-[var(--fg-2)] hover:bg-[#0e5c46]/[0.07] hover:text-[var(--fg)] dark:hover:bg-[#efe6d5]/[0.07]"
                  }`}
                >
                  {it.live && (
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#ef4444]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="xl:hidden">{it.shortLabel}</span>
                  <span className="hidden xl:inline 2xl:hidden">
                    {it.midLabel}
                  </span>
                  <span className="hidden 2xl:inline">{it.label}</span>
                  {active && (
                    <span className="absolute inset-x-2.5 -bottom-0.5 h-px bg-gradient-to-r from-transparent via-[#c9a227] to-transparent" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* ساعت زنده و دکمه‌های سمت چپ */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <HeaderClock className="inline-flex md:hidden lg:inline-flex" />
            <button
              type="button"
              onClick={() => setSettings({ theme: dark ? "light" : "dark" })}
              aria-label={dark ? "حالت روشن" : "حالت تاریک"}
              title={dark ? "تغییر به حالت روشن" : "تغییر به حالت تاریک"}
              className="grid h-9 w-9 place-items-center rounded-full border border-[var(--line)] bg-[var(--panel)] text-[var(--fg-2)] transition-all duration-300 hover:border-[#c9a227] hover:text-[#c9a227]"
            >
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "بستن منو" : "باز کردن منو"}
              aria-expanded={open}
              className="grid h-9 w-9 place-items-center rounded-full border border-[var(--line)] bg-[var(--panel)] text-[var(--fg)] md:hidden"
            >
              {open ? <X size={17} /> : <Menu size={17} />}
            </button>
          </div>
        </div>
        <div className="gold-rule opacity-75" />
      </div>

      {/* منوی موبایل (فقط صفحه‌های کوچک‌تر از ۷۶۸ پیکسل) */}
      <div
        className={`fixed inset-0 z-40 md:hidden ${
          open
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        } transition-opacity duration-300`}
      >
        <div
          className="absolute inset-0 bg-[#04231a]/70 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        />
        <nav
          aria-label="منوی موبایل"
          className={`absolute inset-x-0 top-16 max-h-[calc(100dvh-4rem)] origin-top overflow-y-auto border-b border-[var(--line)] bg-[var(--bg)] px-4 pb-8 pt-3 transition-transform duration-300 ${
            open ? "scale-y-100" : "scale-y-95"
          }`}
        >
          {NAV_ITEMS.map((it, i) => {
            const active =
              it.href === "/" ? pathname === "/" : pathname.startsWith(it.href);
            return (
              <Link
                key={it.href}
                href={it.href}
                onClick={() => setOpen(false)}
                style={{ animationDelay: `${i * 35}ms` }}
                className={`anim-rise flex items-center justify-between border-b border-[var(--line)] px-2 py-3 text-[14.5px] last:border-0 ${
                  active ? "font-bold text-[#c9a227]" : "text-[var(--fg)]"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  {it.label}
                  {it.live && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#ef4444]/15 px-2 py-0.5 text-[10px] font-bold text-[#dc2626] dark:text-[#fca5a5]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#ef4444]" />
                      زنده
                    </span>
                  )}
                </span>
                <span className="num text-[11px] text-[var(--fg-2)]">
                  {fa(String(i + 1).padStart(2, "0"))}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>
      <MidnightNotice />
    </header>
  );
}

export function Footer() {
  const { store, ready, today } = useStore();
  const count = ready ? Object.keys(store.days).length : 0;
  const customCount = ready ? store.customDhikrs.length : 0;
  const jalaliYear = toJalali(fromKey(today)).y;
  return (
    <footer className="relative mt-20 overflow-hidden bg-[#061710] text-[#efe6d5]">
      <div className="gold-rule" />
      <div className="tile-pattern pointer-events-none absolute inset-0 opacity-[0.07]" />
      <div className="relative mx-auto max-w-[1280px] px-4 py-14 sm:px-6">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-md">
            <div className="flex items-center gap-3">
              <Mark className="h-9 w-9" />
              <span className="text-2xl font-extrabold">قرار عاشقی</span>
            </div>
            <p className="mt-4 text-[13.5px] leading-7 text-[#a9bdb4]">
              ویژه‌برنامهٔ ماه مبارک رجب؛ ذکرشمار روزانه، ذکرهای خاص و دلخواه،
              زیارت آنلاین، پخش زندهٔ حرم‌های مطهر، داستان‌ها و روایات، تقویم و
              تاریخچه، گزارش پیشرفت و اعمال این ماه. همهٔ اطلاعات شما روی همین
              دستگاه ذخیره می‌شود و پس از رفرش صفحه از بین نمی‌رود.
            </p>
          </div>
          <div className="flex flex-wrap gap-8 text-[13px] sm:gap-10">
            <div>
              <div className="text-[#c9a227]">روزهای ثبت‌شده</div>
              <div className="num mt-2 text-3xl font-extrabold">
                {fa(count)}
              </div>
            </div>
            <div>
              <div className="text-[#c9a227]">ذکرهای دلخواه</div>
              <div className="num mt-2 text-3xl font-extrabold">
                {fa(customCount)}
              </div>
            </div>
            <div>
              <div className="text-[#c9a227]">نسخهٔ برنامه</div>
              <div dir="ltr" className="num mt-2 text-right text-3xl font-extrabold text-[#e9c766]">
                {APP_VERSION_TAG}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 h-px bg-gradient-to-l from-transparent via-[#c9a227]/50 to-transparent" />

        <div className="mt-6 flex flex-col items-center gap-3 text-center">
          <div className="flex flex-wrap items-center justify-center gap-3 text-[12px]">
            <a
              href="/api/download-images"
              download="qarar-ashghi-images.zip"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#efe6d5]/20 bg-[#efe6d5]/[0.05] px-4 py-1.5 text-[12px] font-medium text-[#cfe0d8] transition-colors hover:border-[#c9a227] hover:text-[#e9c766]"
            >
              <Download size={13} className="text-[#e9c766]" />
              دانلود فایل زیپ تصاویر برنامه (۱۰ تصویر • ۴.۴ مگابایت)
            </a>
          </div>
          <p className="text-[12px] text-[#7d918a]" suppressHydrationWarning>
            قرار عاشقی © {fa(jalaliYear)} — تقویم مطابق با تقویم رسمی ایران
            (Time.ir) • ساخته‌شده برای نزدیک‌تر شدن به خداوند
          </p>
          <p className="inline-flex items-center gap-2 rounded-full border border-[#c9a227]/35 bg-[#c9a227]/[0.08] px-4 py-1.5 text-[13px] text-[#cfe0d8]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#e9c766]" />
            <span>
              سازنده{" "}
              <strong className="font-extrabold text-[#e9c766]">
                علی طلائی
              </strong>
            </span>
          </p>
          <p className="num text-[11.5px] font-medium tracking-wide text-[#9fb5ab]">
            ورژن <span dir="ltr" className="font-bold text-[#e9c766]">{APP_VERSION}</span>
            <span className="mx-1.5 opacity-40">•</span>
            <span dir="ltr" className="font-mono text-[11px] font-bold text-[#c9a227]">
              {APP_VERSION_TAG}
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
