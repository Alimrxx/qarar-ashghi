"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

export function Reveal({
  children,
  delay = 0,
  y = 22,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.65, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** حاشیهٔ اسلیمی — دو شاخهٔ قرینه با یک غنچه در میانه */
export function Islimi({
  className = "h-8 w-56",
  color = "#c9a227",
}: {
  className?: string;
  color?: string;
}) {
  return (
    <svg viewBox="0 0 240 32" className={className} aria-hidden="true">
      <g fill="none" stroke={color} strokeWidth="1.2" strokeLinecap="round">
        <path d="M4 16 C 40 16, 52 6, 76 6 C 96 6, 104 16, 120 16" />
        <path d="M236 16 C 200 16, 188 6, 164 6 C 144 6, 136 16, 120 16" />
        <path d="M4 16 C 40 16, 52 26, 76 26 C 96 26, 104 16, 120 16" opacity="0.55" />
        <path d="M236 16 C 200 16, 188 26, 164 26 C 144 26, 136 16, 120 16" opacity="0.55" />
        <path d="M120 8 L126 16 L120 24 L114 16 Z" />
        <circle cx="120" cy="16" r="2" fill={color} stroke="none" />
        <circle cx="76" cy="6" r="1.6" fill={color} stroke="none" />
        <circle cx="164" cy="6" r="1.6" fill={color} stroke="none" />
        <circle cx="76" cy="26" r="1.6" fill={color} stroke="none" />
        <circle cx="164" cy="26" r="1.6" fill={color} stroke="none" />
      </g>
    </svg>
  );
}

export function SectionHead({
  eyebrow,
  title,
  desc,
  align = "start",
  tone = "dark",
}: {
  eyebrow?: string;
  title: string;
  desc?: string;
  align?: "start" | "center";
  tone?: "dark" | "light";
}) {
  const muted = tone === "dark" ? "text-[var(--fg-2)]" : "text-[#a9bdb4]";
  return (
    <div className={align === "center" ? "text-center" : ""}>
      {eyebrow && (
        <div
          className={`mb-3 text-[11px] font-bold tracking-[0.3em] ${
            tone === "dark" ? "text-[#8a6e1c]" : "text-[#c9a227]"
          }`}
        >
          {eyebrow}
        </div>
      )}
      <h2 className="text-[clamp(1.6rem,3.6vw,2.6rem)] font-extrabold leading-tight tracking-tight">
        {title}
      </h2>
      {desc && (
        <p className={`mt-3 max-w-2xl text-[14.5px] leading-8 ${muted}`}>
          {desc}
        </p>
      )}
      <div
        className={`mt-5 ${align === "center" ? "flex justify-center" : ""}`}
      >
        <Islimi className="h-7 w-44 opacity-80" />
      </div>
    </div>
  );
}

export function Stat({
  label,
  value,
  unit,
  accent = false,
  hint,
}: {
  label: string;
  value: string;
  unit?: string;
  accent?: boolean;
  hint?: string;
}) {
  return (
    <div className="relative">
      <div className="text-[11.5px] font-medium tracking-wide text-[var(--fg-2)]">
        {label}
      </div>
      <div
        className={`num mt-1.5 flex items-baseline gap-1.5 text-[clamp(1.5rem,3vw,2.1rem)] font-extrabold leading-none ${
          accent ? "gold-text" : "text-[var(--fg)]"
        }`}
      >
        <span>{value}</span>
        {unit && (
          <span className="text-[12px] font-semibold opacity-70">{unit}</span>
        )}
      </div>
      {hint && (
        <div className="mt-1.5 text-[11px] text-[var(--fg-2)]">{hint}</div>
      )}
    </div>
  );
}

export function Bar({
  value,
  tone = "jade",
  height = 8,
  delay = 0,
}: {
  value: number;
  tone?: "jade" | "gold" | "tile";
  height?: number;
  delay?: number;
}) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  const bg =
    tone === "gold"
      ? "linear-gradient(90deg,#8a6e1c,#e9c766 45%,#c9a227)"
      : tone === "tile"
        ? "linear-gradient(90deg,#1d6a86,#2e86a8)"
        : "linear-gradient(90deg,#073b2c,#1e8b6a 60%,#6fbfa4)";
  return (
    <div
      className="relative w-full overflow-hidden rounded-full bg-[var(--line)]"
      style={{ height }}
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="absolute inset-y-0 right-0 rounded-full transition-[width] duration-700 ease-out"
        style={{ width: `${pct}%`, background: bg, transitionDelay: `${delay}ms` }}
      />
    </div>
  );
}

export function Chip({
  children,
  active = false,
  onClick,
}: {
  children: ReactNode;
  active?: boolean;
  onClick?: () => void;
}) {
  const Tag = onClick ? "button" : "span";
  return (
    <Tag
      onClick={onClick}
      type={onClick ? "button" : undefined}
      className={`rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition-all duration-300 ${
        active
          ? "border-[#c9a227] bg-[#c9a227]/12 text-[#8a6e1c] dark:text-[#e9c766]"
          : "border-[var(--line)] text-[var(--fg-2)] hover:border-[#c9a227]/60 hover:text-[var(--fg)]"
      }`}
    >
      {children}
    </Tag>
  );
}

export function Panel({
  children,
  className = "",
  glow = false,
}: {
  children: ReactNode;
  className?: string;
  glow?: boolean;
}) {
  return (
    <div
      className={`glass relative rounded-2xl ${
        glow ? "islimi-border" : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-[var(--line)] ${className}`}
      aria-hidden="true"
    />
  );
}
