"use client";

/* بخش جدید: «داستان‌ها و روایات» — امام علی (ع)، امام رضا (ع)، پیامبر اکرم (ص) و سایر امامان (ع) */

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  Bookmark,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Quote,
  Search,
  Shuffle,
  Sparkles,
  X,
} from "lucide-react";
import { useStore } from "@/lib/store";
import {
  NARRATIONS,
  STORIES,
  STORY_FIGURES,
  type Narration,
  type Story,
  type StoryFigure,
} from "@/lib/stories";
import { fa } from "@/lib/dates";
import { Chip, Islimi, Reveal, SectionHead } from "@/components/ui";

type ViewTab = "all" | "stories" | "narrations" | "saved";

const SPOTLIGHTS: {
  figure: Exclude<StoryFigure, "سایر امامان (ع)">;
  title: string;
  subtitle: string;
  image: string;
}[] = [
  {
    figure: "امام علی (ع)",
    title: "امام علی (ع)",
    subtitle: "عدالت، یتیم‌نوازی و حکمت‌های نهج‌البلاغه",
    image: "/images/najaf-hero.jpg",
  },
  {
    figure: "امام رضا (ع)",
    title: "امام رضا (ع)",
    subtitle: "رأفت، فروتنی، حفظ آبرو و حدیث سلسله‌الذهب",
    image: "/images/mashhad.jpg",
  },
  {
    figure: "پیامبر اکرم (ص)",
    title: "پیامبر اکرم (ص)",
    subtitle: "رحمت، گذشت، مهربانی با کودکان و مکارم اخلاق",
    image: "/images/madinah.jpg",
  },
];

export default function DastanhaPage() {
  const { ready, storyRead, storySaved, toggleStoryRead, toggleStorySaved } =
    useStore();

  const [figure, setFigure] = useState<"همه" | StoryFigure>("همه");
  const [tab, setTab] = useState<ViewTab>("all");
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [largeText, setLargeText] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const modalBodyRef = useRef<HTMLDivElement>(null);

  const filteredStories = useMemo(() => {
    const q = query.trim();
    return STORIES.filter((s) => {
      if (figure !== "همه" && s.figure !== figure) return false;
      if (tab === "saved" && !storySaved[s.id]) return false;
      if (!q) return true;
      return (
        s.title.includes(q) ||
        s.subtitle.includes(q) ||
        s.personLabel.includes(q) ||
        s.topic.includes(q) ||
        s.lesson.includes(q) ||
        s.source.includes(q) ||
        s.paragraphs.some((p) => p.includes(q))
      );
    });
  }, [figure, tab, query, storySaved]);

  const filteredNarrations = useMemo(() => {
    const q = query.trim();
    return NARRATIONS.filter((n) => {
      if (figure !== "همه" && n.figure !== figure) return false;
      if (tab === "saved" && !storySaved[n.id]) return false;
      if (!q) return true;
      return (
        n.figure.includes(q) ||
        n.topic.includes(q) ||
        n.ar.includes(q) ||
        n.fa.includes(q) ||
        n.note.includes(q) ||
        n.source.includes(q)
      );
    });
  }, [figure, tab, query, storySaved]);

  const activeIndex = useMemo(
    () => (activeId ? STORIES.findIndex((s) => s.id === activeId) : -1),
    [activeId]
  );
  const activeStory: Story | null =
    activeIndex >= 0 ? STORIES[activeIndex] : null;

  useEffect(() => {
    if (!activeStory) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [activeStory]);

  useEffect(() => {
    if (activeId && modalBodyRef.current) {
      modalBodyRef.current.scrollTop = 0;
    }
  }, [activeId]);

  const readCount = ready
    ? STORIES.filter((s) => storyRead[s.id]).length
    : 0;
  const savedCount = ready
    ? [...STORIES, ...NARRATIONS].filter((x) => storySaved[x.id]).length
    : 0;

  const openRandomStory = () => {
    const pool = filteredStories.length > 0 ? filteredStories : STORIES;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick) setActiveId(pick.id);
  };

  const copyNarration = async (n: Narration) => {
    const text = `${n.figure}:\n«${n.ar}»\n${n.fa}\nمنبع: ${n.source}\n— قرار عاشقی`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(n.id);
      window.setTimeout(() => setCopiedId(null), 2200);
    } catch {
      /* دسترسی به کلیپ‌بورد در برخی مرورگرها محدود است */
    }
  };

  const showStories = tab === "all" || tab === "stories" || tab === "saved";
  const showNarrations =
    tab === "all" || tab === "narrations" || tab === "saved";

  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-24 pt-10 sm:px-6">
      {/* ===== سربرگ ===== */}
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-bl from-[#073b2c] via-[#0b2a22] to-[#04231a] px-6 py-9 text-[#efe6d5] sm:px-9 sm:py-11">
        <img
          src="/images/najaf-hero.jpg"
          alt="حرم مطهر امیرالمؤمنین علی (ع)"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-25"
          loading="eager"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(to left, rgba(4,35,26,0.95) 28%, rgba(4,35,26,0.72))",
          }}
        />
        <div className="tile-pattern pointer-events-none absolute inset-0 opacity-[0.1]" />

        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2.5 text-[11px] font-bold tracking-[0.28em] text-[#e9c766]">
              <BookOpen size={14} />
              STORIES &amp; NARRATIONS
            </div>
            <h1 className="mt-4 text-[clamp(2rem,5.5vw,3.3rem)] font-extrabold leading-tight">
              داستان‌ها و روایات
            </h1>
            <p className="mt-3 text-[14px] leading-8 text-[#b9cdc4]">
              برگ‌هایی روشن و مستند از سیره، مهربانی، عدالت و سخنان امام علی
              (ع)، امام رضا (ع)، پیامبر اکرم (ص) و دیگر امامان معصوم (ع) — هر
              کدام همراه با پیام داستان و منبع معتبر.
            </p>
          </div>

          <button
            type="button"
            onClick={openRandomStory}
            className="flex items-center gap-2 rounded-full bg-gradient-to-l from-[#8a6e1c] via-[#c9a227] to-[#e9c766] px-6 py-3 text-[14px] font-extrabold text-[#061710] shadow-[0_16px_36px_-18px_rgba(233,199,102,0.9)] transition-transform hover:-translate-y-0.5"
          >
            <Shuffle size={16} />
            خواندن یک داستان تصادفی
          </button>
        </div>

        <div className="relative mt-7 h-px bg-gradient-to-l from-transparent via-[#c9a227]/70 to-transparent" />

        <div className="relative mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { k: "داستان‌های مستند", v: fa(STORIES.length) },
            { k: "روایت‌ها و احادیث", v: fa(NARRATIONS.length) },
            {
              k: "داستان‌های خوانده‌شده",
              v: `${fa(readCount)} از ${fa(STORIES.length)}`,
            },
            { k: "نشان‌شده‌ها", v: fa(savedCount) },
          ].map((s) => (
            <div
              key={s.k}
              className="rounded-2xl border border-[#efe6d5]/15 bg-[#efe6d5]/[0.06] px-4 py-3.5 backdrop-blur-sm"
            >
              <div className="text-[10.5px] leading-4 text-[#a9bdb4]">
                {s.k}
              </div>
              <div className="num mt-1.5 text-[22px] font-extrabold leading-none text-[#e9c766]">
                {s.v}
              </div>
            </div>
          ))}
        </div>
      </header>

      {/* ===== سه کارت ویژهٔ انتخاب سریع ===== */}
      <section className="mt-7 grid gap-4 md:grid-cols-3">
        {SPOTLIGHTS.map((sp) => {
          const active = figure === sp.figure;
          const sCount = STORIES.filter((x) => x.figure === sp.figure).length;
          const nCount = NARRATIONS.filter((x) => x.figure === sp.figure).length;
          return (
            <button
              key={sp.figure}
              type="button"
              onClick={() => setFigure(active ? "همه" : sp.figure)}
              className={`group relative overflow-hidden rounded-3xl border p-5 text-right transition-all duration-300 ${
                active
                  ? "border-[#c9a227] ring-2 ring-[#c9a227]/60 ring-offset-2 ring-offset-[var(--bg)]"
                  : "border-[var(--line)] hover:-translate-y-0.5 hover:border-[#c9a227]/60"
              }`}
            >
              <img
                src={sp.image}
                alt={sp.title}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                loading="lazy"
              />
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background: active
                    ? "linear-gradient(to left, rgba(7,59,44,0.92), rgba(4,35,26,0.72))"
                    : "linear-gradient(to left, rgba(4,35,26,0.92), rgba(4,35,26,0.62))",
                }}
              />
              <div className="relative flex items-start justify-between gap-3">
                <div>
                  <div className="text-[18px] font-extrabold text-[#f7f2e8]">
                    {sp.title}
                  </div>
                  <p className="mt-1 text-[12px] leading-6 text-[#c5d7cf]">
                    {sp.subtitle}
                  </p>
                  <div className="num mt-3 inline-flex items-center gap-2 rounded-full border border-[#e9c766]/35 bg-[#04231a]/55 px-3 py-1 text-[11px] font-bold text-[#e9c766]">
                    <span>{fa(sCount)} داستان</span>
                    <span className="opacity-50">•</span>
                    <span>{fa(nCount)} روایت</span>
                  </div>
                </div>
                {active && (
                  <span className="shrink-0 rounded-full bg-[#c9a227] px-2.5 py-1 text-[10.5px] font-extrabold text-[#061710]">
                    انتخاب‌شده
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </section>

      {/* ===== نوار فیلتر و جستجو ===== */}
      <section className="mt-7 space-y-3 rounded-3xl border border-[var(--line)] bg-[var(--panel-solid)] p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "all", label: "همهٔ مطالب" },
                { id: "stories", label: `داستان‌ها (${fa(STORIES.length)})` },
                {
                  id: "narrations",
                  label: `روایت‌ها (${fa(NARRATIONS.length)})`,
                },
                { id: "saved", label: `نشان‌شده‌ها (${fa(savedCount)})` },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`num rounded-full px-4 py-2 text-[12.5px] font-bold transition-all ${
                  tab === t.id
                    ? "bg-[#0e5c46] text-[#f7f2e8] shadow-sm"
                    : "border border-[var(--line)] text-[var(--fg-2)] hover:border-[#c9a227] hover:text-[var(--fg)]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              size={15}
              className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--fg-2)]"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو در داستان‌ها و روایات…"
              className="w-full rounded-full border border-[var(--line)] bg-[var(--bg)] py-2 pl-4 pr-10 text-[13px] outline-none transition-colors focus:border-[#c9a227]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-dashed border-[var(--line)] pt-3">
          <span className="text-[11.5px] font-bold text-[var(--fg-2)]">
            فیلتر بر اساس:
          </span>
          {STORY_FIGURES.map((f) => (
            <Chip key={f} active={figure === f} onClick={() => setFigure(f)}>
              {f}
            </Chip>
          ))}
          {(figure !== "همه" || query || tab !== "all") && (
            <button
              type="button"
              onClick={() => {
                setFigure("همه");
                setQuery("");
                setTab("all");
              }}
              className="mr-auto text-[12px] font-bold text-[#8a6e1c] hover:underline dark:text-[#e9c766]"
            >
              پاک کردن فیلترها
            </button>
          )}
        </div>
      </section>

      {/* ===== بخش داستان‌ها ===== */}
      {showStories && (
        <section className="mt-12">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <SectionHead
              eyebrow="STORIES"
              title={
                figure === "همه"
                  ? "داستان‌های خواندنی از سیرهٔ معصومین (ع)"
                  : `داستان‌های ${figure}`
              }
              desc="روی هر داستان بزنید تا در فضای مطالعهٔ آرام و با امکان بزرگ‌کردن نوشته، آن را کامل بخوانید."
            />
            <span className="num text-[12.5px] font-bold text-[var(--fg-2)]">
              {fa(filteredStories.length)} داستان
            </span>
          </div>

          {filteredStories.length === 0 ? (
            <div className="mt-6 rounded-3xl border border-dashed border-[var(--line)] p-10 text-center text-[13.5px] text-[var(--fg-2)]">
              {tab === "saved"
                ? "هنوز داستانی را نشان نکرده‌اید. با زدن روی آیکون نشان‌کردن کنار هر داستان، آن را اینجا نگه دارید."
                : "داستانی با این فیلتر یافت نشد."}
            </div>
          ) : (
            <div className="mt-7 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredStories.map((s, i) => {
                const isRead = ready && !!storyRead[s.id];
                const isSaved = ready && !!storySaved[s.id];
                return (
                  <Reveal key={s.id} delay={Math.min(i * 0.04, 0.2)} y={16}>
                    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--panel-solid)] transition-all duration-300 hover:-translate-y-1 hover:border-[#c9a227]/60 hover:shadow-[0_24px_50px_-34px_rgba(7,59,44,0.55)]">
                      <div className="relative h-44 overflow-hidden bg-[#04231a]">
                        <img
                          src={s.image}
                          alt={s.imageAlt}
                          loading="lazy"
                          onClick={() => setActiveId(s.id)}
                          className="h-full w-full cursor-pointer object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04231a] via-[#04231a]/30 to-[#04231a]/25" />

                        <div className="absolute inset-x-3.5 top-3.5 flex items-center justify-between gap-2">
                          <span className="rounded-full border border-[#e9c766]/45 bg-[#04231a]/75 px-3 py-1 text-[11px] font-bold text-[#e9c766] backdrop-blur-sm">
                            {s.personLabel}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleStorySaved(s.id)}
                            aria-label={
                              isSaved ? "حذف از نشان‌شده‌ها" : "نشان‌کردن داستان"
                            }
                            aria-pressed={isSaved}
                            className={`grid h-8 w-8 place-items-center rounded-full border backdrop-blur-sm transition-colors ${
                              isSaved
                                ? "border-[#e9c766] bg-[#c9a227] text-[#061710]"
                                : "border-white/25 bg-[#04231a]/60 text-[#efe6d5] hover:border-[#e9c766]"
                            }`}
                          >
                            <Bookmark
                              size={14}
                              fill={isSaved ? "currentColor" : "none"}
                            />
                          </button>
                        </div>

                        <div className="absolute inset-x-3.5 bottom-3 flex items-center justify-between gap-2 text-[11px] text-[#d5e3dc]">
                          <span className="rounded-full bg-[#04231a]/65 px-2.5 py-0.5 backdrop-blur-sm">
                            {s.topic}
                          </span>
                          <span className="num inline-flex items-center gap-1">
                            <Clock size={11} className="text-[#e9c766]" />
                            {fa(s.readMinutes)} دقیقه
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col p-5">
                        <h3 className="text-[16.5px] font-extrabold leading-snug">
                          <button
                            type="button"
                            onClick={() => setActiveId(s.id)}
                            className="text-right transition-colors hover:text-[#0e5c46] dark:hover:text-[#e9c766]"
                          >
                            {s.title}
                          </button>
                        </h3>
                        <p className="mt-2 flex-1 text-[13px] leading-7 text-[var(--fg-2)]">
                          {s.subtitle}
                        </p>

                        <p className="mt-3 truncate border-t border-dashed border-[var(--line)] pt-2.5 text-[11px] text-[var(--fg-2)]">
                          منبع: {s.source}
                        </p>

                        <div className="mt-4 flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => setActiveId(s.id)}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#0e5c46] px-4 py-2.5 text-[13px] font-bold text-[#f7f2e8] transition-colors hover:bg-[#146b51]"
                          >
                            <BookOpen size={14} />
                            مطالعهٔ داستان
                          </button>
                          {isRead && (
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#1e8b6a]/12 px-2.5 py-2 text-[11px] font-bold text-[#1e8b6a] dark:text-[#6fbfa4]">
                              <Check size={12} strokeWidth={3} /> خوانده شد
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* ===== بخش روایت‌ها و احادیث ===== */}
      {showNarrations && (figure !== "سایر امامان (ع)" || tab === "narrations") && (
        <section className="mt-16">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <SectionHead
              eyebrow="NARRATIONS"
              title={
                figure === "همه"
                  ? "روایت‌ها و احادیث منتخب"
                  : `روایت‌های ${figure}`
              }
              desc="سخنان کوتاه و گهربار از امام علی (ع)، امام رضا (ع) و پیامبر اکرم (ص) همراه با متن عربی، ترجمه و منبع."
            />
            <span className="num text-[12.5px] font-bold text-[var(--fg-2)]">
              {fa(filteredNarrations.length)} روایت
            </span>
          </div>

          {filteredNarrations.length === 0 ? (
            <div className="mt-6 rounded-3xl border border-dashed border-[var(--line)] p-10 text-center text-[13.5px] text-[var(--fg-2)]">
              {tab === "saved"
                ? "هنوز روایتی را نشان نکرده‌اید."
                : "روایتی با این فیلتر یافت نشد."}
            </div>
          ) : (
            <div className="mt-7 grid gap-4 md:grid-cols-2">
              {filteredNarrations.map((n, i) => {
                const isSaved = ready && !!storySaved[n.id];
                const copied = copiedId === n.id;
                return (
                  <Reveal key={n.id} delay={Math.min(i * 0.04, 0.2)} y={14}>
                    <figure className="flex h-full flex-col rounded-3xl border border-[var(--line)] bg-[var(--panel-solid)] p-5 transition-all duration-300 hover:border-[#c9a227]/55 sm:p-6">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-[#0e5c46]/12 px-3 py-1 text-[11px] font-extrabold text-[#0e5c46] dark:bg-[#6fbfa4]/12 dark:text-[#6fbfa4]">
                            {n.figure}
                          </span>
                          <span className="rounded-full border border-[#c9a227]/40 px-2.5 py-0.5 text-[10.5px] font-bold text-[#8a6e1c] dark:text-[#e9c766]">
                            {n.topic}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => copyNarration(n)}
                            aria-label="کپی متن روایت"
                            title="کپی متن روایت"
                            className="inline-flex h-8 items-center gap-1 rounded-full border border-[var(--line)] px-2.5 text-[11px] text-[var(--fg-2)] transition-colors hover:border-[#c9a227] hover:text-[var(--fg)]"
                          >
                            {copied ? (
                              <>
                                <Check size={12} className="text-[#1e8b6a]" />
                                <span className="text-[#1e8b6a]">کپی شد</span>
                              </>
                            ) : (
                              <Copy size={13} />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleStorySaved(n.id)}
                            aria-label={
                              isSaved ? "حذف از نشان‌شده‌ها" : "نشان‌کردن روایت"
                            }
                            aria-pressed={isSaved}
                            className={`grid h-8 w-8 place-items-center rounded-full border transition-colors ${
                              isSaved
                                ? "border-[#c9a227] bg-[#c9a227]/15 text-[#8a6e1c] dark:text-[#e9c766]"
                                : "border-[var(--line)] text-[var(--fg-2)] hover:border-[#c9a227]"
                            }`}
                          >
                            <Bookmark
                              size={13}
                              fill={isSaved ? "currentColor" : "none"}
                            />
                          </button>
                        </div>
                      </div>

                      <blockquote
                        dir="rtl"
                        lang="ar"
                        className="mt-4 rounded-2xl border border-[#c9a227]/25 bg-[#0e5c46]/[0.05] px-4 py-3.5 font-arabic text-right text-[clamp(1.1rem,2.2vw,1.38rem)] leading-[2.3] text-[var(--fg)] dark:bg-[#6fbfa4]/[0.05]"
                      >
                        {n.ar}
                      </blockquote>

                      <p className="mt-3.5 text-[13.5px] font-medium leading-8 text-[var(--fg)]">
                        {n.fa}
                      </p>

                      <p className="mt-2 text-[12px] leading-6 text-[var(--fg-2)]">
                        {n.note}
                      </p>

                      <figcaption className="mt-auto pt-4">
                        <div className="border-t border-dashed border-[var(--line)] pt-3 text-[11.5px] font-bold text-[#8a6e1c] dark:text-[#c9a227]">
                          منبع: {n.source}
                        </div>
                      </figcaption>
                    </figure>
                  </Reveal>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* ===== پنجرهٔ مطالعهٔ داستان ===== */}
      <AnimatePresence>
        {activeStory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="story-reader-title"
          >
            <div
              className="absolute inset-0 bg-[#04231a]/78 backdrop-blur-sm"
              onClick={() => setActiveId(null)}
            />

            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[#c9a227]/45 bg-[var(--panel-solid)] shadow-2xl"
            >
              {/* تصویر بالای پنجره */}
              <div className="relative h-44 shrink-0 overflow-hidden bg-[#04231a] sm:h-52">
                <img
                  src={activeStory.image}
                  alt={activeStory.imageAlt}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#04231a] via-[#04231a]/55 to-[#04231a]/25" />

                <button
                  type="button"
                  onClick={() => setActiveId(null)}
                  aria-label="بستن پنجرهٔ مطالعه"
                  className="absolute left-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-white/25 bg-[#04231a]/70 text-[#f7f2e8] backdrop-blur-sm transition-colors hover:border-[#e9c766] hover:text-[#e9c766]"
                >
                  <X size={17} />
                </button>

                <div className="absolute inset-x-5 bottom-4 sm:inset-x-7">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="rounded-full bg-[#c9a227] px-3 py-0.5 font-extrabold text-[#061710]">
                      {activeStory.personLabel}
                    </span>
                    <span className="rounded-full border border-white/25 bg-[#04231a]/60 px-2.5 py-0.5 text-[#efe6d5]">
                      {activeStory.topic}
                    </span>
                    <span className="num inline-flex items-center gap-1 text-[#d5e3dc]">
                      <Clock size={11} className="text-[#e9c766]" />
                      حدود {fa(activeStory.readMinutes)} دقیقه مطالعه
                    </span>
                  </div>
                  <h2
                    id="story-reader-title"
                    className="mt-2 text-[clamp(1.25rem,3vw,1.75rem)] font-extrabold leading-snug text-[#f7f2e8]"
                  >
                    {activeStory.title}
                  </h2>
                </div>
              </div>

              {/* نوار ابزار مطالعه */}
              <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] bg-[var(--bg)]/70 px-5 py-2.5 sm:px-7">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11.5px] text-[var(--fg-2)]">
                    اندازهٔ متن:
                  </span>
                  <button
                    type="button"
                    onClick={() => setLargeText(false)}
                    className={`rounded-full px-2.5 py-1 text-[11.5px] font-bold ${
                      !largeText
                        ? "bg-[#0e5c46] text-[#f7f2e8]"
                        : "border border-[var(--line)] text-[var(--fg-2)]"
                    }`}
                  >
                    معمولی
                  </button>
                  <button
                    type="button"
                    onClick={() => setLargeText(true)}
                    className={`rounded-full px-2.5 py-1 text-[11.5px] font-bold ${
                      largeText
                        ? "bg-[#0e5c46] text-[#f7f2e8]"
                        : "border border-[var(--line)] text-[var(--fg-2)]"
                    }`}
                  >
                    بزرگ
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleStorySaved(activeStory.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-bold transition-colors ${
                      storySaved[activeStory.id]
                        ? "border-[#c9a227] bg-[#c9a227]/15 text-[#8a6e1c] dark:text-[#e9c766]"
                        : "border-[var(--line)] text-[var(--fg-2)] hover:border-[#c9a227]"
                    }`}
                  >
                    <Bookmark
                      size={13}
                      fill={storySaved[activeStory.id] ? "currentColor" : "none"}
                    />
                    {storySaved[activeStory.id] ? "نشان‌شده" : "نشان‌کردن"}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleStoryRead(activeStory.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-bold transition-colors ${
                      storyRead[activeStory.id]
                        ? "border-[#1e8b6a] bg-[#1e8b6a] text-[#f7f2e8]"
                        : "border-[#1e8b6a]/50 text-[#0e5c46] hover:bg-[#1e8b6a]/10 dark:text-[#6fbfa4]"
                    }`}
                  >
                    <CheckCircle2 size={13} />
                    {storyRead[activeStory.id] ? "خوانده شد" : "ثبتِ خوانده شد"}
                  </button>
                </div>
              </div>

              {/* متن داستان */}
              <div
                ref={modalBodyRef}
                className="flex-1 overflow-y-auto px-5 py-6 sm:px-8"
              >
                <div
                  className={`space-y-4 text-justify text-[var(--fg)] ${
                    largeText
                      ? "text-[16.5px] leading-[2.3]"
                      : "text-[14.5px] leading-[2.15]"
                  }`}
                >
                  {activeStory.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>

                {activeStory.quote && (
                  <div className="mt-6 rounded-2xl border border-[#1e8b6a]/30 bg-[#0e5c46]/[0.07] p-5 dark:bg-[#6fbfa4]/[0.07]">
                    <Quote size={16} className="text-[#c9a227]" />
                    {activeStory.quote.ar && (
                      <p
                        dir="rtl"
                        lang="ar"
                        className="mt-2 font-arabic text-right text-[clamp(1.15rem,2.5vw,1.45rem)] leading-[2.3] text-[var(--fg)]"
                      >
                        {activeStory.quote.ar}
                      </p>
                    )}
                    <p className="mt-2 text-[13.5px] font-bold leading-8 text-[var(--fg)]">
                      «{activeStory.quote.fa}»
                    </p>
                  </div>
                )}

                <div className="mt-5 rounded-2xl border border-[#c9a227]/45 bg-[#c9a227]/[0.09] p-4 sm:p-5">
                  <div className="flex items-center gap-1.5 text-[12px] font-extrabold text-[#8a6e1c] dark:text-[#e9c766]">
                    <Sparkles size={14} /> درس و پیام داستان
                  </div>
                  <p className="mt-2 text-[13.5px] leading-8 text-[var(--fg)]">
                    {activeStory.lesson}
                  </p>
                </div>

                <div className="mt-5 flex justify-center">
                  <Islimi className="h-6 w-36 opacity-70" />
                </div>

                <p className="mt-3 text-center text-[12px] text-[var(--fg-2)]">
                  منبع: <b className="text-[var(--fg)]">{activeStory.source}</b>
                </p>
              </div>

              {/* ناوبری داستان قبلی / بعدی */}
              <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[var(--line)] bg-[var(--bg)]/70 px-5 py-3 sm:px-7">
                <button
                  type="button"
                  disabled={activeIndex <= 0}
                  onClick={() => {
                    if (activeIndex > 0)
                      setActiveId(STORIES[activeIndex - 1].id);
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] px-3.5 py-1.5 text-[12.5px] font-bold transition-colors hover:border-[#c9a227] disabled:opacity-35"
                >
                  <ChevronRight size={15} /> داستان قبلی
                </button>

                <span className="num text-[11.5px] text-[var(--fg-2)]">
                  {fa(activeIndex + 1)} از {fa(STORIES.length)}
                </span>

                <button
                  type="button"
                  disabled={activeIndex >= STORIES.length - 1}
                  onClick={() => {
                    if (activeIndex < STORIES.length - 1)
                      setActiveId(STORIES[activeIndex + 1].id);
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] px-3.5 py-1.5 text-[12.5px] font-bold transition-colors hover:border-[#c9a227] disabled:opacity-35"
                >
                  داستان بعدی <ChevronLeft size={15} />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
