"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { BookOpen, Check, MapPin } from "lucide-react";
import { useStore } from "@/lib/store";
import { addDays, fa, formatJalali, fromKey, getRajabWindow } from "@/lib/dates";
import { AMALS, AMAL_GROUPS, HADITHS, getRajabOccasions } from "@/lib/content";
import { Chip, Islimi, Reveal, SectionHead, Skeleton } from "@/components/ui";

export default function AamalPage() {
  const { store, ready, today, toggleAmal } = useStore();
  const [group, setGroup] = useState<string>("همه");

  const { w, occasions } = useMemo(() => {
    const win = getRajabWindow(fromKey(today), store.settings.rajab);
    return { w: win, occasions: getRajabOccasions(win.start, false, win.totalDays) };
  }, [store.settings.rajab, today]);

  if (!ready) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 pb-24 pt-10 sm:px-6">
        <Skeleton className="h-24 w-full" />
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <Skeleton className="h-48 rounded-3xl" />
          <Skeleton className="h-48 rounded-3xl" />
        </div>
      </div>
    );
  }

  const list = AMALS.filter((a) => group === "همه" || a.group === group);
  const doneCount = AMALS.filter((a) => store.amal[a.id]).length;

  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-24 pt-10 sm:px-6">
      <SectionHead
        eyebrow="DEEDS & OCCASIONS"
        title="اعمال و مناسبت‌ها"
        desc="اعمال مستحبی و مناسبت‌های ماه رجب، همراه با ذکر منبع هر یک. می‌توانید اعمال انجام‌شده را علامت بزنید تا در این صفحه ثبت بماند."
      />

      {/* ===== مناسبت‌ها ===== */}
      <Reveal className="mt-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-bl from-[#073b2c] to-[#04231a] p-6 text-[#efe6d5] sm:p-8">
          <img
            src="/images/karbala.jpg"
            alt="حرم امام حسین(ع) در کربلا"
            className="absolute inset-0 h-full w-full object-cover object-top opacity-25"
            loading="lazy"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to left, rgba(4,35,26,0.96) 20%, rgba(4,35,26,0.7))",
            }}
          />
          <div className="relative">
            <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.26em] text-[#e9c766]">
              <span className="h-px w-8 bg-[#c9a227]" /> OCCASIONS
            </div>
            <h2 className="mt-4 text-[clamp(1.4rem,3.4vw,2.1rem)] font-extrabold">
              مناسبت‌های مهم ماه رجب
            </h2>
            <p className="mt-2 text-[13px] text-[#a9bdb4]">
              تاریخ‌های ماه رجب {fa(w.hijriYear)} ه‍.ق مطابق تقویم رسمی ایران
              (Time.ir) و مفاتیح الجنان محاسبه شده است.
            </p>

            <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {occasions.map((o, i) => {
                const date = addDays(w.start, o.day - 1);
                return (
                  <motion.div
                    key={o.id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: "some" }}
                    transition={{
                      duration: 0.55,
                      delay: i * 0.06,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="group flex flex-col rounded-2xl border border-[#efe6d5]/16 bg-[#efe6d5]/[0.06] p-4 backdrop-blur-sm transition-all duration-500 hover:border-[#c9a227]/70 hover:bg-[#efe6d5]/[0.1]"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="num flex items-baseline gap-1 text-[26px] font-extrabold leading-none text-[#e9c766]">
                        {fa(o.day)}
                        <span className="text-[11px] font-bold text-[#c9d9d2]">
                          رجب
                        </span>
                      </span>
                      <div className="flex flex-wrap items-center gap-1">
                        {o.holiday && (
                          <span className="rounded-full bg-[#b4443a]/35 px-2 py-0.5 text-[9.5px] font-bold text-[#ffd0cb]">
                            تعطیل
                          </span>
                        )}
                        <span className="rounded-full border border-[#c9a227]/50 px-2 py-0.5 text-[10px] font-bold text-[#e9c766]">
                          {o.kind}
                        </span>
                      </div>
                    </div>
                    <div className="mt-2.5 text-[13.5px] font-extrabold leading-6">
                      {o.title}
                    </div>
                    <div className="num mt-1 text-[11px] font-bold text-[#6fbfa4]">
                      {formatJalali(date, true)}
                    </div>
                    <p className="mt-2 flex-1 text-[11.5px] leading-6 text-[#a9bdb4]">
                      {o.desc}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </Reveal>

      {/* ===== اعمال مستحبی ===== */}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {AMAL_GROUPS.map((g) => (
            <Chip
              key={g}
              active={group === g}
              onClick={() => setGroup(g)}
            >
              {g}
            </Chip>
          ))}
        </div>
        <div className="num text-[13px] text-[var(--fg-2)]">
          اعمال انجام‌شده:{" "}
          <b className="text-[#1e8b6a]">{fa(doneCount)}</b> از {fa(AMALS.length)}
        </div>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        {list.map((a, i) => {
          const done = !!store.amal[a.id];
          return (
            <Reveal key={a.id} delay={Math.min(i * 0.05, 0.3)} y={16}>
              <article
                className={`relative h-full overflow-hidden rounded-3xl border p-5 transition-all duration-500 sm:p-6 ${
                  done
                    ? "border-[#1e8b6a]/70 bg-[linear-gradient(160deg,rgba(30,139,106,0.12),var(--panel))]"
                    : "border-[var(--line)] bg-[var(--panel)] hover:border-[#c9a227]/50"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <span className="inline-block rounded-full border border-[#c9a227]/45 px-2.5 py-0.5 text-[10.5px] font-bold text-[#8a6e1c] dark:text-[#e9c766]">
                      {a.group}
                    </span>
                    <h3 className="mt-2.5 text-[16px] font-extrabold leading-snug">
                      {a.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleAmal(a.id)}
                    aria-pressed={done}
                    aria-label={`علامت‌گذاری ${a.title}`}
                    className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border transition-all duration-300 ${
                      done
                        ? "border-[#1e8b6a] bg-[#1e8b6a] text-[#f7f2e8] shadow-[0_12px_26px_-16px_rgba(30,139,106,1)]"
                        : "border-[var(--line)] text-[var(--fg-2)] hover:border-[#1e8b6a] hover:text-[#1e8b6a]"
                    }`}
                  >
                    <Check size={18} strokeWidth={3} />
                  </button>
                </div>

                <p className="mt-3 text-[13.5px] leading-8 text-[var(--fg-2)]">
                  {a.desc}
                </p>

                <div className="mt-4 flex items-start gap-2 border-t border-dashed border-[var(--line)] pt-3.5">
                  <MapPin
                    size={13}
                    className="mt-0.5 shrink-0 text-[#c9a227]"
                  />
                  <span className="text-[11.5px] leading-6 text-[var(--fg-2)]">
                    منبع: {a.source}
                  </span>
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>

      {/* ===== احادیث ===== */}
      <div className="mt-14">
        <SectionHead
          eyebrow="SAYINGS"
          title="گفتارهای راهنما"
          desc="آیات قرآن و احادیث صحیح که در این ویژه‌برنامه آورده شده است."
        />
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HADITHS.map((h, i) => (
            <Reveal key={h.source + i} delay={i * 0.05} y={16}>
              <figure className="glass flex h-full flex-col rounded-2xl p-5 transition-all duration-500 hover:-translate-y-1 hover:border-[#c9a227]/50">
                <BookOpen size={15} className="text-[#c9a227]" />
                <blockquote
                  className="mt-3 flex-1 font-arabic text-[17px] leading-9 text-[var(--fg)]"
                  dir="rtl"
                  lang="ar"
                >
                  {h.text}
                </blockquote>
                <figcaption className="mt-4 border-t border-dashed border-[var(--line)] pt-3 text-[11.5px] text-[var(--fg-2)]">
                  {h.source}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
        <div className="mt-8 flex justify-center">
          <Islimi className="h-8 w-56 opacity-70" />
        </div>
      </div>
    </div>
  );
}
