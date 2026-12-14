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
import {
  fromKey,
  getRajabWindow,
  getZonedParts,
  todayKey,
  type ClockZone,
  type RajabSettings,
} from "./dates";
import { DEFAULT_SPECIALS, type SpecialDhikr } from "./special";
import type { CustomDhikr } from "./custom-dhikr";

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
  /** منطقهٔ زمانی ساعت و تغییر روز در نیمه‌شب: رسمی ایران (تهران) یا محلی دستگاه */
  clockZone: ClockZone;
};

export type StoreShape = {
  version: 1;
  createdAt: number;
  settings: Settings;
  dhikrs: Dhikr[];
  days: Record<string, DayRecord>;
  amal: Record<string, boolean>;
  /** بخش افزودنی «ذکرهای خاص» — کاملاً مستقل از پنج ذکر روزانهٔ ماه رجب */
  specials: SpecialDhikr[];
  /** شمارندهٔ هر ذکر خاص، به تفکیک روز: id → تاریخ → تعداد */
  specialCounts: Record<string, Record<string, number>>;
  /** بخش افزودنی «ذکرهای دلخواه» — کاملاً مستقل از روزانه و ذکرهای خاص */
  customDhikrs: CustomDhikr[];
  /** شمارندهٔ هر ذکر دلخواه، به تفکیک روز: id → تاریخ → تعداد */
  customCounts: Record<string, Record<string, number>>;
  /** داستان‌های خوانده‌شده و نشان‌شده (داستان/روایت) */
  storyRead: Record<string, boolean>;
  storySaved: Record<string, boolean>;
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
      "از خداوند صاحب جلالت و بزرگواری، آمرزش می‌خواهم از همهٔ گناهان و لغزش‌ها.",
    totalMonth: 1000,
    daily: 34,
    minutes: 2,
    order: 3,
    core: true,
  },
  {
    id: "istighfar-2",
    name: "استغفرالله الذی لا اله الا هو وحده لا شریک له",
    arabic:
      "أَسْتَغْفِرُ اللَّهَ الَّذِي لَا إِلَٰهَ إِلَّا هُوَ وَحْدَهُ لَا شَرِيكَ لَهُ وَأَتُوبُ إِلَيْهِ",
    translation:
      "از خداوندی که جز او معبودی نیست، یکتاست و شریکی برای او نیست، آمرزش می‌خواهم و به سوی او بازمی‌گردم.",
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
  rajab: { mode: "auto", manualStart: "", manualLength: 30, hijriOffset: 0 },
  showTimes: true,
  clockZone: "tehran",
};

const LEGACY_ISTIGHFAR2_AR =
  "أَسْتَغْفِرُ اللَّهَ الَّذِي لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ وَأَتُوبُ إِلَيْهِ";

function freshStore(): StoreShape {
  return {
    version: 1,
    createdAt: Date.now(),
    settings: DEFAULT_SETTINGS,
    dhikrs: DEFAULT_DHIKRS,
    days: {},
    amal: {},
    specials: DEFAULT_SPECIALS.map((s) => ({ ...s })),
    specialCounts: {},
    customDhikrs: [],
    customCounts: {},
    storyRead: {},
    storySaved: {},
  };
}

function migrate(raw: unknown): StoreShape {
  const base = freshStore();
  if (!raw || typeof raw !== "object") return base;
  const s = raw as Partial<StoreShape>;
  const dhikrs =
    Array.isArray(s.dhikrs) && s.dhikrs.length
      ? s.dhikrs.map((d, i) => {
          const item = { ...DEFAULT_DHIKRS[0], ...d, order: d.order ?? i };
          if (item.id === "istighfar-1" && item.translation?.includes("گناها ")) {
            item.translation = item.translation.replace("گناها ", "گناهان ");
          }
          if (item.id === "istighfar-2" && item.arabic === LEGACY_ISTIGHFAR2_AR) {
            item.name = DEFAULT_DHIKRS[3].name;
            item.arabic = DEFAULT_DHIKRS[3].arabic;
            item.translation = DEFAULT_DHIKRS[3].translation;
          }
          return item;
        })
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
    specials: mergeSpecials(s.specials),
    specialCounts: (
      s.specialCounts && typeof s.specialCounts === "object"
        ? s.specialCounts
        : {}
    ) as Record<string, Record<string, number>>,
    customDhikrs: Array.isArray(s.customDhikrs)
      ? (s.customDhikrs.filter(
          (x): x is CustomDhikr =>
            !!x && typeof x === "object" && typeof x.id === "string" && typeof x.title === "string"
        ))
      : [],
    customCounts: (
      s.customCounts && typeof s.customCounts === "object"
        ? s.customCounts
        : {}
    ) as Record<string, Record<string, number>>,
    storyRead: (
      s.storyRead && typeof s.storyRead === "object" ? s.storyRead : {}
    ) as Record<string, boolean>,
    storySaved: (
      s.storySaved && typeof s.storySaved === "object" ? s.storySaved : {}
    ) as Record<string, boolean>,
  };
}

/** دو ذکر خاصِ اصلی همیشه موجود می‌مانند؛ ذکرهای افزودهٔ کاربر هم حفظ می‌شوند */
function mergeSpecials(incoming: unknown): SpecialDhikr[] {
  const list = Array.isArray(incoming)
    ? (incoming.filter(Boolean) as SpecialDhikr[])
    : [];
  const merged = DEFAULT_SPECIALS.map((def) => {
    const found = list.find((x) => x && x.id === def.id);
    return found ? { ...def, ...found } : { ...def };
  });
  const extra = list.filter(
    (x) => x && x.id && !DEFAULT_SPECIALS.some((d) => d.id === x.id)
  );
  return [...merged, ...extra];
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
  /* ---- ذکرهای خاص (افزودنی) ---- */
  specials: SpecialDhikr[];
  specialCounts: Record<string, Record<string, number>>;
  specialBump: (id: string, delta: number, date?: string) => void;
  specialSet: (id: string, value: number, date?: string) => void;
  specialResetDay: (id: string, date?: string) => void;
  specialClearAll: (id: string) => void;
  addSpecial: (s: Omit<SpecialDhikr, "id">) => void;
  updateSpecial: (id: string, patch: Partial<SpecialDhikr>) => void;
  removeSpecial: (id: string) => void;
  /* ---- ذکرهای دلخواه (افزودنی) ---- */
  customDhikrs: CustomDhikr[];
  customCounts: Record<string, Record<string, number>>;
  addCustomDhikr: (
    item: Omit<CustomDhikr, "id" | "createdAt" | "startDate"> & {
      startDate?: string;
    }
  ) => string;
  updateCustomDhikr: (id: string, patch: Partial<CustomDhikr>) => void;
  removeCustomDhikr: (id: string) => void;
  customBump: (id: string, delta: number, date?: string) => void;
  customSet: (id: string, value: number, date?: string) => void;
  customResetDay: (id: string, date?: string) => void;
  customClearHistory: (id: string) => void;
  /* ---- داستان‌ها و روایات (افزودنی) ---- */
  storyRead: Record<string, boolean>;
  storySaved: Record<string, boolean>;
  toggleStoryRead: (id: string) => void;
  toggleStorySaved: (id: string) => void;
  /* ---- اعلان تغییر روز در نیمه‌شب ---- */
  dayRolloverKey: string | null;
  dismissDayRollover: () => void;
};

const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<StoreShape>(() => freshStore());
  const [ready, setReady] = useState(false);
  const zone: ClockZone = store.settings.clockZone === "local" ? "local" : "tehran";
  const zoneRef = useRef<ClockZone>(zone);
  const [today, setToday] = useState(() => todayKey("tehran"));
  const todayRef = useRef<string>(today);
  const [dayRolloverKey, setDayRolloverKey] = useState<string | null>(null);
  const first = useRef(true);
  const lastZoneRef = useRef<ClockZone>(zone);

  useEffect(() => {
    zoneRef.current = zone;
  }, [zone]);

  useEffect(() => {
    todayRef.current = today;
  }, [today]);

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

  /* تغییر دقیق و خودکار روز در ساعت ۰۰:۰۰:۰۰ (۱۲ شب) بدون پاک‌شدن اطلاعات دیروز */
  useEffect(() => {
    let midnightTimer: number | undefined;
    let active = true;
    const zoneChanged = lastZoneRef.current !== zone;
    lastZoneRef.current = zone;

    const check = (notify: boolean) => {
      if (!active) return;
      const parts = getZonedParts(new Date(), zone);
      if (todayRef.current !== parts.key) {
        todayRef.current = parts.key;
        setToday(parts.key);
        if (notify) setDayRolloverKey(parts.key);
      }
      return parts;
    };

    const scheduleMidnight = () => {
      if (!active) return;
      if (midnightTimer !== undefined) window.clearTimeout(midnightTimer);
      const parts = getZonedParts(new Date(), zone);
      // زمان‌بندی دقیق تا لحظهٔ ۰۰:۰۰:۰۰ (با سقف ۶۰ ثانیه برای مقاومت در برابر خواب رفتن دستگاه)
      const wait = Math.min(parts.msUntilMidnight + 25, 60_000);
      midnightTimer = window.setTimeout(() => {
        check(true);
        scheduleMidnight();
      }, wait);
    };

    const onWake = () => {
      check(true);
      scheduleMidnight();
    };

    // همگام‌سازی اولیه (اگر فقط منطقهٔ زمانی عوض شده، اعلان نیمه‌شب نشان نده)
    const initId = window.setTimeout(() => {
      check(!zoneChanged && ready);
      scheduleMidnight();
    }, 0);

    // بررسی سبکِ هر ثانیه (در صورت ثابت بودن روز هیچ رندر مجددی رخ نمی‌دهد)
    const intervalId = window.setInterval(() => {
      check(true);
    }, 1000);

    window.addEventListener("focus", onWake);
    document.addEventListener("visibilitychange", onWake);

    return () => {
      active = false;
      window.clearTimeout(initId);
      if (midnightTimer !== undefined) window.clearTimeout(midnightTimer);
      window.clearInterval(intervalId);
      window.removeEventListener("focus", onWake);
      document.removeEventListener("visibilitychange", onWake);
    };
  }, [zone, ready]);

  const dismissDayRollover = useCallback(() => setDayRolloverKey(null), []);

  const resolveDate = useCallback((date?: string) => {
    if (date) return date;
    const k = todayKey(zoneRef.current);
    setToday((prev) => (prev === k ? prev : k));
    return k;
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
    (dhikrId: string, value: number, date?: string) => {
      const v = Math.max(0, Math.round(value) || 0);
      patchDay(resolveDate(date), (d) => ({
        ...d,
        counts: { ...d.counts, [dhikrId]: v },
      }));
    },
    [patchDay, resolveDate]
  );

  const bump = useCallback(
    (dhikrId: string, delta: number, date?: string) => {
      patchDay(resolveDate(date), (d) => {
        const cur = d.counts[dhikrId] ?? 0;
        return {
          ...d,
          counts: { ...d.counts, [dhikrId]: Math.max(0, cur + delta) },
        };
      });
    },
    [patchDay, resolveDate]
  );

  const resetDhikr = useCallback(
    (dhikrId: string, date?: string) => {
      patchDay(resolveDate(date), (d) => ({
        ...d,
        counts: { ...d.counts, [dhikrId]: 0 },
      }));
    },
    [patchDay, resolveDate]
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

  /* ---------- ذکرهای خاص (بخش افزودنی) ---------- */

  const patchSpecial = useCallback(
    (id: string, date: string, fn: (cur: number) => number) => {
      setStore((prev) => {
        const per = prev.specialCounts[id] ?? {};
        const cur = per[date] ?? 0;
        return {
          ...prev,
          specialCounts: {
            ...prev.specialCounts,
            [id]: { ...per, [date]: Math.max(0, fn(cur)) },
          },
        };
      });
    },
    []
  );

  const specialBump = useCallback(
    (id: string, delta: number, date?: string) => {
      patchSpecial(id, resolveDate(date), (cur) => cur + delta);
    },
    [patchSpecial, resolveDate]
  );

  const specialSet = useCallback(
    (id: string, value: number, date?: string) => {
      patchSpecial(id, resolveDate(date), () =>
        Math.max(0, Math.round(value) || 0)
      );
    },
    [patchSpecial, resolveDate]
  );

  const specialResetDay = useCallback(
    (id: string, date?: string) => {
      patchSpecial(id, resolveDate(date), () => 0);
    },
    [patchSpecial, resolveDate]
  );

  const specialClearAll = useCallback((id: string) => {
    setStore((prev) => {
      const next = { ...prev.specialCounts };
      delete next[id];
      return { ...prev, specialCounts: next };
    });
  }, []);

  const addSpecial = useCallback((s: Omit<SpecialDhikr, "id">) => {
    setStore((prev) => ({
      ...prev,
      specials: [
        ...prev.specials,
        { ...s, id: `special-${Date.now().toString(36)}` },
      ],
    }));
  }, []);

  const updateSpecial = useCallback((id: string, patch: Partial<SpecialDhikr>) => {
    setStore((prev) => ({
      ...prev,
      specials: prev.specials.map((x) => (x.id === id ? { ...x, ...patch } : x)),
    }));
  }, []);

  const removeSpecial = useCallback((id: string) => {
    setStore((prev) => {
      const next = { ...prev.specialCounts };
      delete next[id];
      return {
        ...prev,
        specials: prev.specials.filter((x) => x.id !== id),
        specialCounts: next,
      };
    });
  }, []);

  /* ---------- ذکرهای دلخواه (بخش افزودنی) ---------- */

  const addCustomDhikr = useCallback(
    (
      item: Omit<CustomDhikr, "id" | "createdAt" | "startDate"> & {
        startDate?: string;
      }
    ) => {
      const id = `cd-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      const entry: CustomDhikr = {
        ...item,
        id,
        createdAt: Date.now(),
        startDate: item.startDate || today,
      };
      setStore((prev) => ({
        ...prev,
        customDhikrs: [entry, ...prev.customDhikrs],
      }));
      return id;
    },
    [today]
  );

  const updateCustomDhikr = useCallback(
    (id: string, patch: Partial<CustomDhikr>) => {
      setStore((prev) => ({
        ...prev,
        customDhikrs: prev.customDhikrs.map((x) =>
          x.id === id ? { ...x, ...patch } : x
        ),
      }));
    },
    []
  );

  const removeCustomDhikr = useCallback((id: string) => {
    setStore((prev) => {
      const next = { ...prev.customCounts };
      delete next[id];
      return {
        ...prev,
        customDhikrs: prev.customDhikrs.filter((x) => x.id !== id),
        customCounts: next,
      };
    });
  }, []);

  const patchCustom = useCallback(
    (id: string, date: string, fn: (cur: number) => number) => {
      setStore((prev) => {
        const per = prev.customCounts[id] ?? {};
        const cur = per[date] ?? 0;
        return {
          ...prev,
          customCounts: {
            ...prev.customCounts,
            [id]: { ...per, [date]: Math.max(0, fn(cur)) },
          },
        };
      });
    },
    []
  );

  const customBump = useCallback(
    (id: string, delta: number, date?: string) => {
      patchCustom(id, resolveDate(date), (cur) => cur + delta);
    },
    [patchCustom, resolveDate]
  );

  const customSet = useCallback(
    (id: string, value: number, date?: string) => {
      patchCustom(id, resolveDate(date), () =>
        Math.max(0, Math.round(value) || 0)
      );
    },
    [patchCustom, resolveDate]
  );

  const customResetDay = useCallback(
    (id: string, date?: string) => {
      patchCustom(id, resolveDate(date), () => 0);
    },
    [patchCustom, resolveDate]
  );

  const customClearHistory = useCallback((id: string) => {
    setStore((prev) => {
      const next = { ...prev.customCounts };
      delete next[id];
      return { ...prev, customCounts: next };
    });
  }, []);

  /* ---------- داستان‌ها و روایات (بخش افزودنی) ---------- */

  const toggleStoryRead = useCallback((id: string) => {
    setStore((prev) => ({
      ...prev,
      storyRead: { ...prev.storyRead, [id]: !prev.storyRead[id] },
    }));
  }, []);

  const toggleStorySaved = useCallback((id: string) => {
    setStore((prev) => ({
      ...prev,
      storySaved: { ...prev.storySaved, [id]: !prev.storySaved[id] },
    }));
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
    specials: store.specials,
    specialCounts: store.specialCounts,
    specialBump,
    specialSet,
    specialResetDay,
    specialClearAll,
    addSpecial,
    updateSpecial,
    removeSpecial,
    customDhikrs: store.customDhikrs,
    customCounts: store.customCounts,
    addCustomDhikr,
    updateCustomDhikr,
    removeCustomDhikr,
    customBump,
    customSet,
    customResetDay,
    customClearHistory,
    storyRead: store.storyRead,
    storySaved: store.storySaved,
    toggleStoryRead,
    toggleStorySaved,
    dayRolloverKey,
    dismissDayRollover,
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
  const { store, today } = useStore();
  return useMemo(
    () => getRajabWindow(fromKey(today), store.settings.rajab),
    [store.settings.rajab, today]
  );
}
