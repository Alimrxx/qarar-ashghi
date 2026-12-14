/* بخش افزودنی: ذکرهای خاص و سخنان امیرالمؤمنین علی(ع) */

export type SpecialDhikr = {
  id: string;
  title: string;
  /** متنی که بالای ذکر می‌آید (دستور / وعده) */
  note: string;
  noteSource: string;
  arabic: string;
  translation?: string;
  source?: string;
  /** هدف روزانه */
  dailyGoal: number;
  /** هدف کل (مثلاً هزار بار در این ماه) */
  monthGoal: number;
  /** هدف تعداد روزها (مثلاً چهل روز) */
  daysGoal?: number;
  /** برچسب کوتاه اختیاری (مثلاً زمان خواندن) */
  badge?: string;
  core?: boolean;
};

/** ذکرهای خاصِ اصلی — همیشه حفظ می‌شوند و حذف‌شدنی نیستند */
export const DEFAULT_SPECIALS: SpecialDhikr[] = [
  {
    id: "istighfar-jalal",
    title: "استغفارِ هزارباره در ماه رجب",
    note: "اگر کسی در طول این ماه، هزار بار خداوند را با این نام یاد کند — «اللَّهُ ذُو الْجَلَالِ وَالْإِكْرَامِ» — خداوند فرموده است: اگر او را نبخشم، پروردگار شما نیستم.",
    noteSource: "منقول در مفاتیح الجنان و بحارالأنوار، اعمال ماه رجب",
    arabic: "أَسْتَغْفِرُ اللَّهَ ذَا الْجَلَالِ وَالْإِكْرَامِ مِنْ جَمِيعِ الذُّنُوبِ وَالْآثَامِ",
    translation:
      "از خداوند صاحب شکوه و بزرگواری، آمرزش می‌خواهم از همهٔ گناهان و لغزش‌ها.",
    source: "از اذکار ماه رجب",
    dailyGoal: 34,
    monthGoal: 1000,
    core: true,
  },
  {
    id: "madkhale-sidq",
    title: "آیهٔ مُدخَلَ صِدق — چهل روز برای دیدار امام عصر(عج)",
    note: "شیخ رجبعلی خیاط فرموده است: هرکس به مدت چهل روز، روزی صد مرتبه این آیه را بخواند، امام عصر(عج) را خواهد دید.",
    noteSource: "منقول از شیخ رجبعلی خیاط، اسرار و انوار",
    arabic:
      "وَقُل رَّبِّ أَدْخِلْنِي مُدْخَلَ صِدْقٍ وَأَخْرِجْنِي مُخْرَجَ صِدْقٍ وَاجْعَل لِّي مِن لَّدُنكَ سُلْطَانًا نَّصِيرًا",
    translation:
      "و بگو: پروردگارا، مرا با درون‌شدنی راستین وارد کن و با بیرون‌شدنی راستین بیرون ببر، و برایم از نزد خود سلطنتی یاری‌دهنده قرار ده.",
    source: "قرآن کریم، سورهٔ اسراء (۱۷)، آیهٔ ۸۰",
    dailyGoal: 100,
    monthGoal: 4000,
    daysGoal: 40,
    core: true,
  },
  {
    id: "dua-qabl-khab",
    title: "دعای سریع‌التأثیر قبل از خواب (اجابت آرزوها)",
    note: "خداوند گفته اگر قبل از خواب هرکس این دعا را بگوید، از غیب آرزویش را اجابت می‌کند (دعای سریع‌التأثیر است — خیلی‌ها با این دعا آرزوهای غیرممکنشان اجابت شده است).",
    noteSource:
      "نقل مشهور دربارهٔ خواندن پیش از خواب؛ اصل فرازها برگرفته از دعای سریع‌الإجابة امام موسی کاظم(ع) در البلد الأمین (کفعمی) و مفاتیح الجنان",
    arabic:
      "اللَّهُمَّ إِنِّي أَطَعْتُكَ فِي أَحَبِّ الْأَشْيَاءِ إِلَيْكَ وَهُوَ التَّوْحِيدُ وَارْزُقْنِي مِنْ حَيْثُ أَحْتَسِبُ",
    translation:
      "خداوندا، همانا من تو را در محبوب‌ترین چیزها نزدت — که همان توحید و یکتاپرستی است — اطاعت کردم؛ و مرا از جایی که گمان می‌برم روزی ده.",
    source:
      "برگرفته از دعای سریع‌الإجابة امام موسی کاظم(ع) — البلد الأمین (کفعمی) و مفاتیح الجنان",
    dailyGoal: 1,
    monthGoal: 30,
    daysGoal: 30,
    badge: "هر شب قبل از خواب",
    core: true,
  },
];

/* ---------- سخنان امیرالمؤمنین علی(ع) ---------- */

export type AliSaying = { ar: string; fa: string; source: string };

export const IMAM_ALI_SAYINGS: AliSaying[] = [
  {
    ar: "النَّاسُ صِنْفَانِ: إِمَّا أَخٌ لَكَ فِي الدِّينِ، وَإِمَّا نَظِيرٌ لَكَ فِي الْخَلْقِ",
    fa: "مردم دو دسته‌اند: یا برادر دینیِ تو هستند، یا همانندِ تو در آفرینش.",
    source: "نهج البلاغه، نامهٔ ۵۳ (عهدنامهٔ مالک اشتر)",
  },
  {
    ar: "قِيمَةُ كُلِّ امْرِئٍ مَا يُحْسِنُهُ",
    fa: "ارزش هر کس به اندازهٔ آن چیزی است که آن را نیکو می‌داند.",
    source: "نهج البلاغه، حکمت",
  },
  {
    ar: "لَا غِنَى كَالْعَقْلِ، وَلَا فَقْرَ كَالْجَهْلِ، وَلَا مُظَاهَرَةَ أَوْثَقُ مِنَ الْمُشَاوَرَةِ",
    fa: "هیچ توانگری مانند خرد نیست، و هیچ تهیدستی مانند نادانی، و هیچ پشتوانه‌ای استوارتر از مشورت.",
    source: "نهج البلاغه، حکمت",
  },
  {
    ar: "الدُّنْيَا دَارُ مَمَرٍّ لَا دَارُ مَقَرٍّ",
    fa: "دنیا سراگذر است، نه سرای ماندن.",
    source: "نهج البلاغه، حکمت",
  },
  {
    ar: "لَا تَكُنْ عَبْدَ غَيْرِكَ وَقَدْ جَعَلَكَ اللَّهُ حُرًّا",
    fa: "بندهٔ دیگری مباش، آن‌گاه که خداوند تو را آزاد آفریده است.",
    source: "نهج البلاغه، نامهٔ ۳۱ (به امام حسن علیه‌السلام)",
  },
  {
    ar: "الْعِلْمُ يَحْرُسُكَ وَأَنْتَ تَحْرُسُ الْمَالَ",
    fa: "دانش، تو را پاسداری می‌کند؛ و تو پاسدارِ مالی.",
    source: "نهج البلاغه، حکمت",
  },
  {
    ar: "مَنْ عَرَفَ نَفْسَهُ فَقَدْ عَرَفَ رَبَّهُ",
    fa: "هر کس خود را شناخت، پروردگارش را شناخته است.",
    source: "غرر الحکم و درر الکلم (آمدی)",
  },
  {
    ar: "إِذَا تَمَّ الْعَقْلُ نَقَصَ الْكَلَامُ",
    fa: "چون خرد کامل شود، گفتار کم گردد.",
    source: "غرر الحکم و درر الکلم (آمدی)",
  },
  {
    ar: "لَا تَسْتَحِ مِنْ إِعْطَاءِ الْقَلِيلِ، فَإِنَّ الْحِرْمَانَ أَقَلُّ مِنْهُ",
    fa: "از بخشیدنِ اندک شرم مکن، که محرومیت از آن کمتر است.",
    source: "نهج البلاغه، حکمت",
  },
  {
    ar: "مَنْ نَصَبَ نَفْسَهُ لِلنَّاسِ إِمَامًا فَلْيَبْدَأْ بِتَعْلِيمِ نَفْسِهِ",
    fa: "هر کس خود را پیشوای مردم قرار داد، باید نخست به آموزشِ خود بپردازد.",
    source: "نهج البلاغه، حکمت",
  },
];

/* ---------- آمار مشتق‌شده ---------- */

export type SpecialStats = {
  todayCount: number;
  todayRemaining: number;
  todayPct: number;
  todayDone: boolean;
  totalCount: number;
  totalPct: number;
  totalRemaining: number;
  activeDays: number;
  goalDays: number;
  daysPct: number;
  daysDone: boolean;
};

export function specialStats(
  per: Record<string, number> | undefined,
  s: SpecialDhikr,
  today: string
): SpecialStats {
  const entries = Object.entries(per ?? {});
  const todayCount = per?.[today] ?? 0;
  const totalCount = entries.reduce((a, [, v]) => a + (v || 0), 0);
  const activeDays = entries.filter(([, v]) => (v || 0) > 0).length;
  const goalDays = entries.filter(([, v]) => (v || 0) >= s.dailyGoal).length;
  const todayPct =
    s.dailyGoal > 0 ? Math.min(todayCount / s.dailyGoal, 1) : 0;
  const totalPct = s.monthGoal > 0 ? Math.min(totalCount / s.monthGoal, 1) : 0;
  const daysPct = s.daysGoal ? Math.min(activeDays / s.daysGoal, 1) : 0;
  return {
    todayCount,
    todayRemaining: Math.max(s.dailyGoal - todayCount, 0),
    todayPct,
    todayDone: s.dailyGoal > 0 && todayCount >= s.dailyGoal,
    totalCount,
    totalPct,
    totalRemaining: Math.max(s.monthGoal - totalCount, 0),
    activeDays,
    goalDays,
    daysPct,
    daysDone: !!s.daysGoal && activeDays >= s.daysGoal,
  };
}
