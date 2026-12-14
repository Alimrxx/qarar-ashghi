"use client";

/* ساختار ذخیره‌سازی نسخهٔ ۱ — طراحی‌شده برای همگام‌سازی آینده با سرور */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { getRajabWindow, todayKey, type RajabSettings } from "./dates";

export const STORAGE_KEY = "qarar-ashghi:v1";

export type Dhikr = {
  id: string;
  name: string;
  arabic: string;
  translation?: string;
  /** تعداد کل موردنیاز در ماه */
  totalMonth: number;
  /** تعداد روزانه */
  daily: number;
  /** زمان تقریبی روزانه (دقیقه) */
  minutes: number;
  order: number;
  core?: boolean;
};

export type DayRecord = {
  date: string;
  counts: Record<string, number>;
  updatedAt: number;
};

export type Settings = {
  theme: "light" | "dark";
  rajab: RajabSettings;
  showTimes: boolean;
};

export type StoreShape = {
  version: 1;
  createdAt: number;
  settings: Settings;
  dhikrs: Dhikr[];
  days: Record<string, DayRecord>;
  amal: Record<string, boolean>;
};

/** پنج ذکر اصلی — دقیقاً مطابق جدول ارائه‌شده */
export const DEFAULT_DHIKRS: Dhikr[] = [
  {
    id: "towhid",
    name: "سورهٔ توحید",
    arabic:
      "قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ",
    translation:
      "بگو: او خدای یکتاست. خدای یکتا و بی‌نیاز است. نزاده و زاده نشده و هیچ‌کس همتای او نیست.",
    totalMonth: 1000,
    daily: 34,
    minutes: 3,
    order: 1,
    core: true,
  },
  {
    id: "tahlil",
    name: "لا اله الا الله",
    arabic: "لَا إِلَٰهَ إِلَّا اللَّهُ",
    translation: "جز خدای یکتا هیچ معبودی نیست.",
    totalMonth: 1000,
    daily: 34,
    minutes: 1,
    order: 2,
    core: true,
  },
  {
    id: "istighfar-1",
    name: "استغفرالله ذوالجلال والإکرام",
    arabic:
      "أَسْتَغْفِرُ اللَّهَ ذَا الْجَلَالِ وَالْإِكْرَامِ مِنْ جَمِيعِ الذُّنُوبِ وَالْآثَامِ",
    translation:
      "از خداوند صاحب جلالت و بزرگواری، آمرزش می‌خواهم از همهٔ گناها و لغزش‌ها.",
    totalMonth: 1000,
    daily: 34,
    minutes: 2,
    order: 3,
    core: true,
  },
  {
    id: "istighfar-2",
    name: "استغفرالله الذی لا اله الا هو",
    arabic:
      "أَسْتَغْفِرُ اللَّهَ الَّذِي لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ وَأَتُوبُ إِلَيْهِ",
    translation:
      "از خداوندی که جز او معبودی نیست، زنده و برپادارنده است، استغفار می‌کنم و به سوی او بازمی‌گردم.",
    totalMonth: 400,
    daily: 14,
    minutes: 2,
    order: 4,
    core: true,
  },
  {
    id: "istighfar-3",
    name: "استغفرالله و أتوب إلیه",
    arabic: "أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ",
    translation: "از خدا استغفار می‌کنم و به سوی او توبه می‌کنم.",
    totalMonth: 2100,
    daily: 70,
    minutes: 2,
    order: 5,
    core: true,
  },
];

export const DEFAULT_SETTINGS: Settings = {
  theme: "light",
  rajab: { mode: "auto", manualStart: "", manualLength: 30 },
  showTimes: true,
};

function freshStore(): StoreShape {
  return {
    version: 1,
    createdAt: Date.now(),
    settings: DEFAULT_SETTINGS,
    dhikrs: DEFAULT_DHIKRS,
    days: {},
    amal: {},
  };
}

function migrate(raw: unknown): StoreShape {
  const base = freshStore();
  if (!raw || typeof raw !== "object") return base;
  const s = raw as Partial<StoreShape>;
  const dhikrs =
    Array.isArray(s.dhikrs) && s.dhikrs.length
      ? s.dhikrs.map((d, i) => ({ ...DEFAULT_DHIKRS[0], ...d, order: d.order ?? i }))
      : base.dhikrs;
  return {
    version: 1,
    createdAt: s.createdAt ?? base.createdAt,
    settings: {
      ...base.settings,
      ...(s.settings ?? {}),
      rajab: { ...base.settings.rajab, ...(s.settings?.rajab ?? {}) },
    },
    dhikrs,
    days: (s.days && typeof s.days === "object" ? s.days : {}) as Record<
      string,
      DayRecord
    >,
    amal: (s.amal && typeof s.amal === "object" ? s.amal : {}) as Record<
      string,
      boolean
    >,
  };
}

type Ctx = {
  ready: boolean;
  store: StoreShape;
  today: string;
  counts: Record<string, number>;
  setCount: (dhikrId: string, value: number, date?: string) => void;
  bump: (dhikrId: string, delta: number, date?: string) => void;
  resetDhikr: (dhikrId: string, date?: string) => void;
  updateDhikr: (id: string, patch: Partial<Dhikr>) => void;
  addDhikr: (d: Omit<Dhikr, "order">) => void;
  removeDhikr: (id: string) => void;
  setSettings: (patch: Partial<Settings>) => void;
  toggleAmal: (id: string) => void;
  resetAll: () => void;
  clearDays: () => void;
  dayRecord: (date: string) => DayRecord | undefined;
};

const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<StoreShape>(() => freshStore());
  const [ready, setReady] = useState(false);
  const [today, setToday] = useState(() => todayKey());
  const first = useRef(true);

  /* بارگذاری از LocalStorage */
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setStore(migrate(JSON.parse(raw)));
    } catch {
      /* دادهٔ خراب — با حالت پیش‌فرض ادامه می‌دهیم */
    }
    setReady(true);
  }, []);

  /* ذخیرهٔ خودکار */
  useEffect(() => {
    if (!ready) return;
    if (first.current) {
      first.current = false;
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      /* حافظه پر است */
    }
  }, [store, ready]);

  /* تغییر روز بدون پاک‌شدن دیروز */
  useEffect(() => {
    const id = window.setInterval(() => {
      const k = todayKey();
      setToday((prev) => (prev === k ? prev : k));
    }, 30000);
    return () => window.clearInterval(id);
  }, []);

  /* تم */
  useEffect(() => {
    if (!ready) return;
    const root = document.documentElement;
    root.dataset.theme = store.settings.theme;
    root.classList.toggle("dark", store.settings.theme === "dark");
  }, [store.settings.theme, ready]);

  const dayRecord = useCallback(
    (date: string) => store.days[date],
    [store.days]
  );

  const counts = useMemo(
    () => store.days[today]?.counts ?? {},
    [store.days, today]
  );

  const patchDay = useCallback(
    (date: string, fn: (d: DayRecord) => DayRecord) => {
      setStore((prev) => {
        const existing: DayRecord = prev.days[date] ?? {
          date,
          counts: {},
          updatedAt: Date.now(),
        };
        return {
          ...prev,
          days: { ...prev.days, [date]: { ...fn(existing), updatedAt: Date.now() } },
        };
      });
    },
    []
  );

  const setCount = useCallback(
    (dhikrId: string, value: number, date = today) => {
      const v = Math.max(0, Math.round(value) || 0);
      patchDay(date, (d) => ({
        ...d,
        counts: { ...d.counts, [dhikrId]: v },
      }));
    },
    [patchDay, today]
  );

  const bump = useCallback(
    (dhikrId: string, delta: number, date = today) => {
      patchDay(date, (d) => {
        const cur = d.counts[dhikrId] ?? 0;
        return {
          ...d,
          counts: { ...d.counts, [dhikrId]: Math.max(0, cur + delta) },
        };
      });
    },
    [patchDay, today]
  );

  const resetDhikr = useCallback(
    (dhikrId: string, date = today) => {
      patchDay(date, (d) => ({
        ...d,
        counts: { ...d.counts, [dhikrId]: 0 },
      }));
    },
    [patchDay, today]
  );

  const updateDhikr = useCallback((id: string, patch: Partial<Dhikr>) => {
    setStore((prev) => ({
      ...prev,
      dhikrs: prev.dhikrs.map((d) => (d.id === id ? { ...d, ...patch } : d)),
    }));
  }, []);

  const addDhikr = useCallback((d: Omit<Dhikr, "order">) => {
    setStore((prev) => ({
      ...prev,
      dhikrs: [...prev.dhikrs, { ...d, order: prev.dhikrs.length + 1 }],
    }));
  }, []);

  const removeDhikr = useCallback((id: string) => {
    setStore((prev) => ({
      ...prev,
      dhikrs: prev.dhikrs.filter((d) => d.id !== id),
    }));
  }, []);

  const setSettings = useCallback((patch: Partial<Settings>) => {
    setStore((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const toggleAmal = useCallback((id: string) => {
    setStore((prev) => ({
      ...prev,
      amal: { ...prev.amal, [id]: !prev.amal[id] },
    }));
  }, []);

  const resetAll = useCallback(() => setStore(freshStore()), []);

  const clearDays = useCallback(() => {
    setStore((prev) => ({ ...prev, days: {} }));
  }, []);

  const value: Ctx = {
    ready,
    store,
    today,
    counts,
    setCount,
    bump,
    resetDhikr,
    updateDhikr,
    addDhikr,
    removeDhikr,
    setSettings,
    toggleAmal,
    resetAll,
    clearDays,
    dayRecord,
  };

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore(): Ctx {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}

/* ---------- محاسبات مشترک ---------- */

export function dhikrProgress(
  dhikr: Dhikr,
  counts: Record<string, number>
) {
  const done = counts[dhikr.id] ?? 0;
  const dailyTarget = dhikr.daily;
  const remaining = Math.max(dailyTarget - done, 0);
  const pct = dailyTarget > 0 ? Math.min(done / dailyTarget, 1) : 0;
  const monthPct =
    dhikr.totalMonth > 0 ? Math.min(done / dhikr.totalMonth, 1) : 0;
  return {
    done,
    remaining,
    pct,
    monthPct,
    complete: dailyTarget > 0 && done >= dailyTarget,
    extra: Math.max(done - dailyTarget, 0),
  };
}

export function daySummary(dhikrs: Dhikr[], counts: Record<string, number>) {
  let doneTotal = 0;
  let targetTotal = 0;
  let minutesDone = 0;
  let minutesTotal = 0;
  let completed = 0;
  dhikrs.forEach((d) => {
    const p = dhikrProgress(d, counts);
    doneTotal += p.done;
    targetTotal += d.daily;
    minutesTotal += d.minutes;
    if (p.complete) {
      completed += 1;
      minutesDone += d.minutes;
    } else if (d.daily > 0) {
      minutesDone += d.minutes * (p.done / d.daily);
    }
  });
  const pct = targetTotal > 0 ? Math.min(doneTotal / targetTotal, 1) : 0;
  return {
    doneTotal,
    targetTotal,
    completed,
    remaining: dhikrs.length - completed,
    pct,
    minutesTotal,
    minutesRemaining: Math.max(Math.round(minutesTotal - minutesDone), 0),
    minutesRemainingExact: Math.max(minutesTotal - minutesDone, 0),
    allDone: dhikrs.length > 0 && completed === dhikrs.length,
  };
}

export function useRajab() {
  const { store, ready } = useStore();
  return useMemo(
    () => getRajabWindow(new Date(), store.settings.rajab),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [store.settings.rajab, ready, todayKey()]
  );
}
