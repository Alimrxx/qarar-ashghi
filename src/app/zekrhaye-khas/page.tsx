"use client";

/* بخش افزودنی: «ذکرهای خاص» — مستقل از بخش روزانهٔ ماه رجب */

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Plus, Save, Sparkles, Star } from "lucide-react";
import { useStore } from "@/lib/store";
import { IMAM_ALI_SAYINGS, specialStats } from "@/lib/special";
import {
  fa,
  formatHijri,
  formatJalali,
  fromKey,
  getRajabWindow,
  parseDigits,
} from "@/lib/dates";
import { Bar, Islimi, Reveal, SectionHead } from "@/components/ui";
import { SpecialCard } from "@/components/special-card";
import { PageClockBadge } from "@/components/live-clock";

type Draft = {
  title: string;
  note: string;
  noteSource: string;
  arabic: string;
  translation: string;
  source: string;
  dailyGoal: string;
  monthGoal: string;
  daysGoal: string;
};

const emptyDraft = (): Draft => ({
  title: "",
  note: "",
  noteSource: "",
  arabic: "",
  translation: "",
  source: "",
  dailyGoal: "",
  monthGoal: "",
  daysGoal: "",
});

export default function ZekrhayeKhasPage() {
  const {
    store,
    ready,
    today,
    specials,
    specialCounts,
    specialBump,
    specialSet,
    specialResetDay,
    specialClearAll,
    addSpecial,
    removeSpecial,
  } = useStore();
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState<Draft>(emptyDraft());
  const [flash, setFlash] = useState<string | null>(null);

  const hijriOffset = store.settings.rajab.hijriOffset ?? 0;

  const data = useMemo(() => {
    const w = getRajabWindow(fromKey(today), store.settings.rajab);
    let totalDone = 0;
    let activeDays = 0;
    let doneToday = 0;
    specials.forEach((s) => {
      const st = specialStats(specialCounts[s.id], s, today);
      totalDone += st.totalCount;
      activeDays = Math.max(activeDays, st.activeDays);
      if (st.todayDone) doneToday += 1;
    });
    const dates = new Set<string>();
    specials.forEach((s) => {
      Object.entries(specialCounts[s.id] ?? {}).forEach(([k, v]) => {
        if (v > 0) dates.add(k);
      });
    });
    return { w, totalDone, activeDays, doneToday, daysWithActivity: dates.size };
  }, [store.settings.rajab, specials, specialCounts, today]);

  const now = fromKey(today);
  const field =
    "w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-[14px] outline-none transition-colors focus:border-[#c9a227]";

  const notify = (msg: string) => {
    setFlash(msg);
    window.setTimeout(() => setFlash(null), 2800);
  };

  const submit = () => {
    if (!draft.title.trim() || !draft.arabic.trim()) return;
    addSpecial({
      title: draft.title.trim(),
      note: draft.note.trim(),
      noteSource: draft.noteSource.trim() || "منبع توسط کاربر ثبت شده است",
      arabic: draft.arabic.trim(),
      translation: draft.translation.trim() || undefined,
      source: draft.source.trim() || undefined,
      dailyGoal: Math.max(1, parseDigits(draft.dailyGoal) || 10),
      monthGoal: Math.max(1, parseDigits(draft.monthGoal) || 300),
      daysGoal:
        parseDigits(draft.daysGoal) > 0 ? parseDigits(draft.daysGoal) : undefined,
      core: false,
    });
    setDraft(emptyDraft());
    setAdding(false);
    notify("ذکر خاصِ جدید اضافه شد");
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-24 pt-10 sm:px-6">
      {/* ===== سربرگ ===== */}
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-bl from-[#073b2c] via-[#0b2a22] to-[#04231a] px-6 py-9 text-[#efe6d5] sm:px-9 sm:py-11">
        <img
          src="/images/mashhad.jpg"
          alt="حرم امام رضا(ع) در مشهد مقدس"
          className="absolute inset-0 h-full w-full object-cover object-[60%_center] opacity-22"
          loading="lazy"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to left, rgba(4,35,26,0.96) 25%, rgba(4,35,26,0.78))",
          }}
        />
        <div className="tile-pattern pointer-events-none absolute inset-0 opacity-[0.1]" />

        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2.5 text-[11px] font-bold tracking-[0.3em] text-[#e9c766]">
              <Star size={13} />
              SPECIAL DHIKR
            </div>
            <h1 className="mt-4 text-[clamp(2rem,5.5vw,3.3rem)] font-extrabold leading-tight">
              ذکرهای خاص
            </h1>
            <p className="mt-3 text-[14px] leading-8 text-[#a9bdb4]">
              این بخش جدا از «روزانهٔ ماه رجب» است. پنج ذکر اصلیِ برنامهٔ روزانه
              دست‌نخورده سر جای خودشان باقی‌اند؛ ذکرهای این صفحه شمارندهٔ
              کاملاً مستقل خودشان را دارند و تاریخچه‌شان روزانه ذخیره می‌شود.
            </p>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-3 text-[#a9bdb4]">
            <PageClockBadge />
            <div>
              <div className="text-[11px]">تاریخ شمسی</div>
              <div className="num mt-1 text-[13.5px] font-bold text-[#f7f2e8]" suppressHydrationWarning>
                {formatJalali(now, true)}
              </div>
            </div>
            <div>
              <div className="text-[11px]">تاریخ قمری</div>
              <div className="num mt-1 text-[13.5px] font-bold text-[#f7f2e8]" suppressHydrationWarning>
                {formatHijri(now, hijriOffset)}
              </div>
            </div>
            <div>
              <div className="text-[11px]">روز رجب</div>
              <div className="num mt-1 text-[13.5px] font-bold text-[#e9c766]" suppressHydrationWarning>
                {data.w.status === "active"
                  ? `${fa(data.w.currentDay)} از ${fa(data.w.totalDays)}`
                  : "—"}
              </div>
            </div>
          </div>
        </div>

        <div className="relative mt-7 h-px bg-gradient-to-l from-transparent via-[#c9a227]/70 to-transparent" />

        <div className="relative mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { k: "ذکرهای خاص", v: fa(specials.length) },
            { k: "تکمیل‌شدهٔ امروز", v: fa(data.doneToday) },
            { k: "مجموع ثبت‌شده", v: fa(data.totalDone) },
            { k: "روزهای دارای فعالیت", v: fa(data.daysWithActivity) },
          ].map((s) => (
            <div
              key={s.k}
              className="rounded-2xl border border-[#efe6d5]/15 bg-[#efe6d5]/[0.06] px-4 py-3.5 backdrop-blur-sm"
            >
              <div className="text-[10.5px] leading-4 text-[#a9bdb4]">
                {s.k}
              </div>
              <div className="num mt-1.5 text-[24px] font-extrabold leading-none text-[#e9c766]">
                {s.v}
              </div>
            </div>
          ))}
        </div>
      </header>

      {flash && (
        <div className="anim-rise mt-5 rounded-2xl border border-[#1e8b6a]/60 bg-[#1e8b6a]/10 px-5 py-3.5 text-[13.5px] font-bold text-[#1e8b6a]">
          {flash}
        </div>
      )}

      {/* ===== نوار اقدام ===== */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[13px] text-[var(--fg-2)]">
          <Sparkles size={15} className="text-[#c9a227]" />
          برای هر ذکر، متنِ بالای آن (دستور یا وعده) همراه با منبع آورده شده
          است.
        </div>
        <button
          type="button"
          onClick={() => setAdding((v) => !v)}
          className="flex items-center gap-2 rounded-full bg-[#0e5c46] px-5 py-2.5 text-[13.5px] font-bold text-[#f7f2e8] transition-colors hover:bg-[#146b51]"
        >
          <Plus size={15} /> افزودن ذکر خاصِ جدید
        </button>
      </div>

      {/* ===== فرم افزودن ===== */}
      {adding && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="overflow-hidden"
        >
          <div className="mt-4 rounded-3xl border border-[#c9a227]/50 bg-[#c9a227]/[0.07] p-5 sm:p-6">
            <h2 className="text-[15.5px] font-extrabold">ذکر خاصِ جدید</h2>
            <Islimi className="mt-3 h-6 w-32 opacity-70" />
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[12.5px]" htmlFor="sp-title">
                  عنوان *
                </label>
                <input
                  id="sp-title"
                  className={field}
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  placeholder="مثلاً دعای عهد چهل روزه"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[12.5px]" htmlFor="sp-ar">
                  متن عربی *
                </label>
                <input
                  id="sp-ar"
                  dir="rtl"
                  lang="ar"
                  className={`${field} font-arabic`}
                  value={draft.arabic}
                  onChange={(e) => setDraft({ ...draft, arabic: e.target.value })}
                />
              </div>
              <div className="md:col-span-2">
                <label className="mb-1.5 block text-[12.5px]" htmlFor="sp-note">
                  متن بالای ذکر (دستور / وعده)
                </label>
                <textarea
                  id="sp-note"
                  rows={2}
                  className={`${field} resize-y leading-7`}
                  value={draft.note}
                  onChange={(e) => setDraft({ ...draft, note: e.target.value })}
                />
              </div>
              <div className="md:col-span-2">
                <label className="mb-1.5 block text-[12.5px]" htmlFor="sp-ns">
                  منبعِ متن بالا
                </label>
                <input
                  id="sp-ns"
                  className={field}
                  value={draft.noteSource}
                  onChange={(e) =>
                    setDraft({ ...draft, noteSource: e.target.value })
                  }
                />
              </div>
              <div className="md:col-span-2">
                <label className="mb-1.5 block text-[12.5px]" htmlFor="sp-tr">
                  ترجمهٔ فارسی
                </label>
                <input
                  id="sp-tr"
                  className={field}
                  value={draft.translation}
                  onChange={(e) =>
                    setDraft({ ...draft, translation: e.target.value })
                  }
                />
              </div>
              <div className="md:col-span-2">
                <label className="mb-1.5 block text-[12.5px]" htmlFor="sp-src">
                  منبعِ خود ذکر (آیه/روایت)
                </label>
                <input
                  id="sp-src"
                  className={field}
                  value={draft.source}
                  onChange={(e) => setDraft({ ...draft, source: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[12.5px]" htmlFor="sp-dg">
                  هدف روزانه
                </label>
                <input
                  id="sp-dg"
                  inputMode="numeric"
                  className={`${field} num`}
                  value={draft.dailyGoal}
                  onChange={(e) =>
                    setDraft({ ...draft, dailyGoal: e.target.value })
                  }
                  placeholder="۱۰۰"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[12.5px]" htmlFor="sp-mg">
                  هدف کل
                </label>
                <input
                  id="sp-mg"
                  inputMode="numeric"
                  className={`${field} num`}
                  value={draft.monthGoal}
                  onChange={(e) =>
                    setDraft({ ...draft, monthGoal: e.target.value })
                  }
                  placeholder="۴۰۰۰"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[12.5px]" htmlFor="sp-dys">
                  هدف تعداد روزها (اختیاری)
                </label>
                <input
                  id="sp-dys"
                  inputMode="numeric"
                  className={`${field} num`}
                  value={draft.daysGoal}
                  onChange={(e) =>
                    setDraft({ ...draft, daysGoal: e.target.value })
                  }
                  placeholder="۴۰"
                />
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={submit}
                disabled={!draft.title.trim() || !draft.arabic.trim()}
                className="flex items-center gap-2 rounded-full bg-gradient-to-l from-[#8a6e1c] to-[#e9c766] px-5 py-2.5 text-[13.5px] font-extrabold text-[#061710] transition-opacity disabled:opacity-40"
              >
                <Save size={15} /> ذخیرهٔ ذکر
              </button>
              <button
                type="button"
                onClick={() => setAdding(false)}
                className="rounded-full border border-[var(--line)] px-5 py-2.5 text-[13.5px]"
              >
                انصراف
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* ===== کارت‌ها ===== */}
      <div
        className={`mt-6 grid gap-6 transition-opacity duration-500 xl:grid-cols-2 ${
          ready ? "opacity-100" : "opacity-55"
        }`}
      >
        {specials.map((s, i) => (
          <Reveal
            key={s.id}
            delay={Math.min(i * 0.08, 0.24)}
            y={18}
            className={
              specials.length % 2 === 1 && i === specials.length - 1
                ? "xl:col-span-2"
                : ""
            }
          >
            <SpecialCard
              special={s}
              index={i}
              per={specialCounts[s.id]}
              today={today}
              onBump={(delta, date) => specialBump(s.id, delta, date)}
              onSet={(v, date) => specialSet(s.id, v, date)}
              onResetDay={(date) => specialResetDay(s.id, date)}
              onClearAll={() => {
                removeSpecial(s.id);
                notify("ذکر خاص حذف و تاریخچه‌اش پاک شد");
              }}
            />
          </Reveal>
        ))}
      </div>

      {specials.length === 0 && (
        <div className="mt-6 rounded-3xl border border-dashed border-[var(--line)] p-12 text-center">
          <p className="text-[14.5px] text-[var(--fg-2)]">
            هنوز ذکر خاصی ثبت نشده است.
          </p>
        </div>
      )}

      {/* ===== سخنان امیرالمؤمنین(ع) ===== */}
      <div className="mt-20">
        <SectionHead
          eyebrow="WORDS OF AMIR AL-MU'MININ"
          title="سخنان امیرالمؤمنین علی(ع)"
          desc="ده سخن از نهج البلاغه و غرر الحکم؛ در صفحهٔ اصلی، هر بار که وارد سایت شوید یکی از این سخنان به‌صورت تصادفی نمایش داده می‌شود."
        />
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {IMAM_ALI_SAYINGS.map((s, i) => (
            <Reveal key={i} delay={Math.min(i * 0.05, 0.3)} y={16}>
              <figure className="glass flex h-full flex-col rounded-2xl p-5 transition-all duration-500 hover:-translate-y-1 hover:border-[#c9a227]/50">
                <div className="flex items-center gap-2 text-[10.5px] font-bold tracking-[0.22em] text-[#8a6e1c] dark:text-[#e9c766]">
                  <span className="num">{fa(String(i + 1).padStart(2, "0"))}</span>
                  <span className="h-px w-6 bg-[#c9a227]/60" />
                </div>
                <blockquote
                  dir="rtl"
                  lang="ar"
                  className="font-arabic mt-3 text-[clamp(1.05rem,2.2vw,1.3rem)] leading-[2.3] text-[var(--fg)]"
                >
                  {s.ar}
                </blockquote>
                <p className="mt-3 border-t border-dashed border-[var(--line)] pt-3 text-[13px] leading-7 text-[var(--fg-2)]">
                  {s.fa}
                </p>
                <figcaption className="mt-auto pt-3 text-[11.5px] font-bold text-[#8a6e1c] dark:text-[#c9a227]">
                  {s.source}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>

      {/* ===== یادداشت ===== */}
      <Reveal className="mt-8">
        <div className="rounded-3xl border border-[var(--line)] bg-[var(--panel)] p-6">
          <h3 className="text-[15px] font-extrabold">دربارهٔ این بخش</h3>
          <div className="mt-4 space-y-3 text-[13px] leading-8 text-[var(--fg-2)]">
            <p>
              ذکرهای این صفحه هیچ تأثیری بر برنامهٔ «روزانهٔ ماه رجب» ندارند؛
              مجموع ۱۸۶ مرتبه و ۱۰ دقیقهٔ برنامهٔ روزانه همان است که بود.
              شمارندهٔ هر ذکر خاص به تفکیک تاریخ ذخیره می‌شود، بنابراین با
              تغییر روز، شمارش روز جدید از نو آغاز می‌شود و روزهای گذشته حفظ
              می‌مانند.
            </p>
            <div>
              <div className="mb-2 text-[11.5px] font-bold text-[var(--fg)]">
                پیشرفت هدف کلِ همهٔ ذکرهای خاص
              </div>
              <Bar
                value={
                  specials.reduce((a, s) => {
                    const st = specialStats(specialCounts[s.id], s, today);
                    return a + st.totalPct;
                  }, 0) / Math.max(specials.length, 1)
                }
                tone="gold"
                height={9}
              />
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link
              href="/roozane"
              className="rounded-full border border-[var(--line)] px-5 py-2.5 text-[13.5px] font-bold transition-colors hover:border-[#c9a227]"
            >
              بازگشت به روزانهٔ ماه رجب
            </Link>
            <Link
              href="/zekrhaye-delkhah"
              className="rounded-full border border-[#c9a227]/50 px-5 py-2.5 text-[13.5px] font-bold text-[#8a6e1c] transition-colors hover:bg-[#c9a227]/10 dark:text-[#e9c766]"
            >
              رفتن به ذکرهای دلخواه
            </Link>
            <Link
              href="/taqvim"
              className="rounded-full border border-[var(--line)] px-5 py-2.5 text-[13.5px] font-bold transition-colors hover:border-[#c9a227]"
            >
              تقویم و تاریخچه
            </Link>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
