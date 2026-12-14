"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, Moon, Sun } from "lucide-react";
import { useStore } from "@/lib/store";
import { fa } from "@/lib/dates";

export const NAV_ITEMS = [
  { href: "/", label: "ماه رجب" },
  { href: "/roozane", label: "روزانه ماه رجب" },
  { href: "/taqvim", label: "تقویم و تاریخچه" },
  { href: "/gozaresh", label: "گزارش پیشرفت" },
  { href: "/aamal", label: "اعمال و مناسبت‌ها" },
  { href: "/settings", label: "تنظیمات" },
];

/** نشان هشت‌پر — نقش اسلیمیِ مربع‌وش (رب‌الهزب) */
export function Mark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="mk-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f2dd9b" />
          <stop offset="45%" stopColor="#c9a227" />
          <stop offset="100%" stopColor="#8a6e1c" />
        </linearGradient>
      </defs>
      <path
        d="M32 3 L46 18 L61 32 L46 46 L32 61 L18 46 L3 32 L18 18 Z"
        fill="none"
        stroke="url(#mk-g)"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M18 18 H46 V46 H18 Z"
        fill="none"
        stroke="url(#mk-g)"
        strokeWidth="1.6"
        opacity="0.85"
      />
      <circle cx="32" cy="32" r="9.5" fill="none" stroke="url(#mk-g)" strokeWidth="1.6" />
      <circle cx="32" cy="32" r="3.2" fill="url(#mk-g)" />
    </svg>
  );
}

export function Nav() {
  const pathname = usePathname();
  const { store, ready, setSettings } = useStore();
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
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
  // در صفحهٔ اصلی و بالای صفحه، منو روی تصویر حرم قرار می‌گیرد
  const overHero = pathname === "/" && !solid;

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        className={`relative z-50 transition-all duration-500 ${
          solid
            ? "border-b border-[var(--line)] bg-[var(--bg)]/88 backdrop-blur-xl shadow-[0_10px_30px_-24px_rgba(7,59,44,0.7)]"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1280px] items-center gap-3 px-4 sm:px-6">
          <Link href="/" className="group flex items-center gap-2.5 shrink-0">
            <Mark className="h-8 w-8 transition-transform duration-500 group-hover:rotate-45" />
            <span className="flex flex-col leading-none">
              <span
                className="text-[17px] font-extrabold tracking-tight"
                style={{ color: overHero ? "#EFE6D5" : "var(--fg)" }}
              >
                قرار عاشقی
              </span>
              <span
                className="mt-0.5 text-[10px] tracking-[0.22em]"
                style={{ color: "#C9A227" }}
              >
                MAH-E-RAJAB
              </span>
            </span>
          </Link>

          <nav className="mx-auto hidden items-center gap-1 lg:flex">
            {NAV_ITEMS.map((it) => {
              const active =
                it.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(it.href);
              return (
                <Link
                  key={it.href}
                  href={it.href}
                  className={`relative rounded-full px-3.5 py-2 text-[13.5px] font-medium transition-colors duration-300 ${
                    active
                      ? overHero
                        ? "text-[#f7f2e8]"
                        : "text-[var(--fg)]"
                      : overHero
                        ? "text-[#a9bdb4] hover:text-[#f7f2e8]"
                        : "text-[var(--fg-2)] hover:text-[var(--fg)]"
                  }`}
                >
                  {it.label}
                  {active && (
                    <span className="absolute inset-x-3 -bottom-0.5 h-px bg-gradient-to-r from-transparent via-[#c9a227] to-transparent" />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="mr-auto flex items-center gap-2 lg:mr-0">
            <button
              type="button"
              onClick={() =>
                setSettings({ theme: dark ? "light" : "dark" })
              }
              aria-label={dark ? "حالت روشن" : "حالت تاریک"}
              className="grid h-9 w-9 place-items-center rounded-full border border-[var(--line)] text-[var(--fg-2)] transition-all duration-300 hover:border-[#c9a227] hover:text-[#c9a227]"
            >
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label="منو"
              className="grid h-9 w-9 place-items-center rounded-full border border-[var(--line)] text-[var(--fg)] lg:hidden"
            >
              {open ? <X size={17} /> : <Menu size={17} />}
            </button>
          </div>
        </div>
        <div className="gold-rule opacity-70" />
      </div>

      {/* منوی موبایل */}
      <div
        className={`fixed inset-0 z-40 lg:hidden ${
          open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        } transition-opacity duration-300`}
      >
        <div
          className="absolute inset-0 bg-[#04231a]/70 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        />
        <nav
          className={`absolute inset-x-0 top-16 origin-top px-4 pb-8 pt-4 transition-transform duration-400 ${
            open ? "scale-y-100" : "scale-y-90"
          } border-b border-[var(--line)] bg-[var(--bg)]`}
        >
          {NAV_ITEMS.map((it, i) => {
            const active =
              it.href === "/" ? pathname === "/" : pathname.startsWith(it.href);
            return (
              <Link
                key={it.href}
                href={it.href}
                onClick={() => setOpen(false)}
                style={{ animationDelay: `${i * 45}ms` }}
                className={`anim-rise flex items-center justify-between border-b border-[var(--line)] px-2 py-3.5 text-[15px] ${
                  active ? "font-bold text-[#c9a227]" : "text-[var(--fg)]"
                }`}
              >
                <span>{it.label}</span>
                <span className="num text-[11px] text-[var(--fg-2)]">
                  {fa(String(i + 1).padStart(2, "0"))}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  const { store, ready } = useStore();
  const count = ready ? Object.keys(store.days).length : 0;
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
              ویژه‌برنامهٔ ماه مبارک رجب؛ ذکرشمار روزانه، تقویم و تاریخچه، گزارش
              پیشرفت و اعمال این ماه. همهٔ اطلاعات شما روی همین دستگاه ذخیره
              می‌شود و پس از رفرش صفحه از بین نمی‌رود.
            </p>
          </div>
          <div className="flex gap-10 text-[13px]">
            <div>
              <div className="text-[#c9a227]">روزهای ثبت‌شده</div>
              <div className="num mt-2 text-3xl font-extrabold">
                {fa(count)}
              </div>
            </div>
            <div>
              <div className="text-[#c9a227]">نسخهٔ ذخیره‌سازی</div>
              <div className="num mt-2 text-3xl font-extrabold">۱</div>
            </div>
          </div>
        </div>
        <div className="mt-10 h-px bg-gradient-to-l from-transparent via-[#c9a227]/50 to-transparent" />
        <p className="mt-6 text-center text-[12px] text-[#7d918a]">
          قرار عاشقی © {new Date().getFullYear()} — ساخته‌شده برای نزدیک‌تر شدن
          به خداوند
        </p>
      </div>
    </footer>
  );
}
