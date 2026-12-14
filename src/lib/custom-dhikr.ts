/* بخش افزودنی: «ذکرهای دلخواه» — فهرست ذکرهای آماده و محاسبات پیشرفت */

import { addDays, fromKey, keyOf } from "./dates";

export type CustomDhikrCategory =
  | "صلوات"
  | "تسبیح"
  | "استغفار"
  | "گشایش و حاجت"
  | "آرامش و قرآن"
  | "شخصی";

export const CUSTOM_CATEGORIES: CustomDhikrCategory[] = [
  "صلوات",
  "تسبیح",
  "استغفار",
  "گشایش و حاجت",
  "آرامش و قرآن",
  "شخصی",
];

export const PRESET_FILTER_CATEGORIES = [
  "همه",
  "صلوات",
  "تسبیح",
  "استغفار",
  "گشایش و حاجت",
  "آرامش و قرآن",
] as const;

export type CustomDhikr = {
  id: string;
  presetId?: string;
  title: string;
  /** متن ذکر (عربی یا فارسی) */
  arabic: string;
  translation?: string;
  /** نیت، توضیح یا یادداشت شخصی */
  intention?: string;
  source?: string;
  category: CustomDhikrCategory;
  /** تعداد تکرار در هر روز */
  dailyGoal: number;
  /** تعداد روزهای دوره (مثلاً ۷، ۱۴، ۳۰، ۴۰) */
  daysGoal: number;
  /** هدف کل اختیاری؛ در صورت نبود برابر با dailyGoal × daysGoal */
  totalGoal?: number;
  createdAt: number;
  startDate: string;
};

export type PresetDhikr = {
  id: string;
  title: string;
  arabic: string;
  translation: string;
  benefit: string;
  source: string;
  category: Exclude<CustomDhikrCategory, "شخصی">;
  dailyGoal: number;
  daysGoal: number;
};

/** ذکرهای آماده برای افزودن سریع (بدون نیاز به تایپ کردن) */
export const PRESET_DHIKRS: PresetDhikr[] = [
  {
    id: "preset-salawat",
    title: "صلوات بر محمد و آل محمد (ص)",
    arabic: "اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ وَآلِ مُحَمَّدٍ وَعَجِّلْ فَرَجَهُمْ",
    translation:
      "خداوندا، بر محمد و خاندان محمد درود فرست و در فرج آنان شتاب فرما.",
    benefit: "از محبوب‌ترین و پرفضیلت‌ترین اذکار برای آرامش دل، برکت و استجابت دعا.",
    source: "الکافی (شیخ کلینی)، ج ۲؛ مفاتیح الجنان",
    category: "صلوات",
    dailyGoal: 100,
    daysGoal: 40,
  },
  {
    id: "preset-yunusiyyah",
    title: "ذکر یونسیه",
    arabic:
      "لَا إِلَٰهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ",
    translation:
      "معبودی جز تو نیست؛ منزّهی تو! همانا من از ستمکاران بودم.",
    benefit: "مناجات حضرت یونس (ع)؛ سفارش‌شده برای رفع غم و اندوه و گشایش امور.",
    source: "قرآن کریم، سورهٔ انبیاء، آیهٔ ۸۷",
    category: "آرامش و قرآن",
    dailyGoal: 100,
    daysGoal: 40,
  },
  {
    id: "preset-istighfar-rabbi",
    title: "استغفرالله ربی و أتوب إلیه",
    arabic: "أَسْتَغْفِرُ اللَّهَ رَبِّي وَأَتُوبُ إِلَيْهِ",
    translation: "از خداوند، پروردگارم، آمرزش می‌خواهم و به سوی او بازمی‌گردم.",
    benefit: "مناسب برای مداومت روزانه (به‌ویژه سحرگاهان و پس از نماز عصر).",
    source: "مفاتیح الجنان؛ الکافی، ج ۲",
    category: "استغفار",
    dailyGoal: 70,
    daysGoal: 30,
  },
  {
    id: "preset-tasbihat-zahra",
    title: "تسبیحات حضرت زهرا (س)",
    arabic:
      "اللَّهُ أَكْبَرُ (۳۴)  •  الْحَمْدُ لِلَّهِ (۳۳)  •  سُبْحَانَ اللَّهِ (۳۳)",
    translation:
      "خدا بزرگ‌تر است (۳۴ بار) • ستایش ویژهٔ خداست (۳۳ بار) • خدا پاک و منزّه است (۳۳ بار).",
    benefit: "سفارش‌شده پس از هر نماز و پیش از خواب؛ مجموع هر دور ۱۰۰ ذکر است.",
    source: "الکافی (شیخ کلینی)، ج ۳؛ مفاتیح الجنان",
    category: "تسبیح",
    dailyGoal: 100,
    daysGoal: 30,
  },
  {
    id: "preset-tasbihat-arbaah",
    title: "تسبیحات اربعه",
    arabic:
      "سُبْحَانَ اللَّهِ وَالْحَمْدُ لِلَّهِ وَلَا إِلَٰهَ إِلَّا اللَّهُ وَاللَّهُ أَكْبَرُ",
    translation:
      "پاک است خدا، ستایش از آنِ خداست، معبودی جز خدا نیست و خدا بزرگ‌تر است.",
    benefit: "از باقیات‌الصالحات و اذکار بسیار سفارش‌شده در شبانه‌روز و ماه رجب.",
    source: "الکافی، ج ۲؛ مفاتیح الجنان",
    category: "تسبیح",
    dailyGoal: 34,
    daysGoal: 30,
  },
  {
    id: "preset-hawqalah",
    title: "حوقله (لا حول ولا قوة إلا بالله)",
    arabic: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ الْعَلِيِّ الْعَظِيمِ",
    translation:
      "هیچ دگرگونی و نیرویی نیست مگر به یاری خداوندِ بلندمرتبه و بزرگ.",
    benefit: "برای تقویت توکل، آرامش در سختی‌ها و دور شدن اندوه و نگرانی.",
    source: "الکافی (شیخ کلینی)، ج ۲؛ مفاتیح الجنان",
    category: "گشایش و حاجت",
    dailyGoal: 100,
    daysGoal: 30,
  },
  {
    id: "preset-hasbunallah",
    title: "حسبنا الله و نعم الوکیل",
    arabic: "حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ",
    translation: "خداوند ما را بس است و چه نیکو کارگزار و تکیه‌گاهی است.",
    benefit: "ذکر توکل و آرامش قلب هنگام دشواری‌ها و تصمیم‌های مهم.",
    source: "قرآن کریم، سورهٔ آل‌عمران، آیهٔ ۱۷۳",
    category: "آرامش و قرآن",
    dailyGoal: 70,
    daysGoal: 14,
  },
  {
    id: "preset-amman-yujib",
    title: "أَمَّنْ يُجِيبُ (رفع گرفتاری و شفا)",
    arabic:
      "أَمَّنْ يُجِيبُ الْمُضْطَرَّ إِذَا دَعَاهُ وَيَكْشِفُ السُّوءَ",
    translation:
      "کیست که درمانده را هنگامی که او را می‌خواند اجابت می‌کند و گرفتاری را برطرف می‌سازد؟",
    benefit: "آیه‌ای سرشار از امید برای دعای شفای بیماران و گشایش گره‌ها.",
    source: "قرآن کریم، سورهٔ نمل، آیهٔ ۶۲",
    category: "گشایش و حاجت",
    dailyGoal: 70,
    daysGoal: 7,
  },
  {
    id: "preset-wa-man-yattaq",
    title: "آیهٔ «وَمَنْ يَتَّقِ اللَّهَ» (رزق و گشایش)",
    arabic:
      "وَمَنْ يَتَّقِ اللَّهَ يَجْعَلْ لَهُ مَخْرَجًا ۝ وَيَرْزُقْهُ مِنْ حَيْثُ لَا يَحْتَسِبُ ۚ وَمَنْ يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ",
    translation:
      "و هر که تقوای الهی پیشه کند، خدا برایش راه برون‌رفتی قرار می‌دهد و از جایی که گمان نمی‌برد روزی‌اش می‌دهد؛ و هر که بر خدا توکل کند، او برایش کافی است.",
    benefit: "برای توکل، تقوا، برکت در زندگی و گشایش روزی حلال.",
    source: "قرآن کریم، سورهٔ طلاق، آیات ۲ و ۳",
    category: "آرامش و قرآن",
    dailyGoal: 3,
    daysGoal: 40,
  },
  {
    id: "preset-salamati-imam",
    title: "دعای سلامتی امام زمان (عج)",
    arabic:
      "اللَّهُمَّ كُنْ لِوَلِيِّكَ الْحُجَّةِ بْنِ الْحَسَنِ، صَلَوَاتُكَ عَلَيْهِ وَعَلَىٰ آبَائِهِ، فِي هَٰذِهِ السَّاعَةِ وَفِي كُلِّ سَاعَةٍ، وَلِيًّا وَحَافِظًا وَقَائِدًا وَنَاصِرًا وَدَلِيلًا وَعَيْنًا، حَتَّىٰ تُسْكِنَهُ أَرْضَكَ طَوْعًا وَتُمَتِّعَهُ فِيهَا طَوِيلًا",
    translation:
      "خدایا، برای ولیّت حجت بن الحسن — که درود تو بر او و پدرانش باد — در این ساعت و در هر ساعت، سرپرست و نگهبان و رهبر و یاور و راهنما و دیده‌بان باش، تا او را با رغبت در زمینت ساکن گردانی و زمانی طولانی بهره‌مندش سازی.",
    benefit: "تجدید عهد روزانه و دعا برای سلامتی و تعجیل در فرج امام عصر (عج).",
    source: "الکافی، ج ۴؛ مفاتیح الجنان",
    category: "صلوات",
    dailyGoal: 7,
    daysGoal: 40,
  },
  {
    id: "preset-ya-dhal-jalal",
    title: "یا ذَا الجَلالِ وَالإِکرام",
    arabic: "يَا ذَا الْجَلَالِ وَالْإِكْرَامِ",
    translation: "ای صاحب شکوه و بزرگواری.",
    benefit: "از اسماء حسنای الهی و ذکر روز یکشنبه؛ سفارش‌شده به مداومت در دعا و نیایش.",
    source: "قرآن کریم، سورهٔ الرحمن، آیهٔ ۷۸؛ مفاتیح الجنان",
    category: "تسبیح",
    dailyGoal: 100,
    daysGoal: 30,
  },
  {
    id: "preset-ya-hayyu",
    title: "یا حَیُّ یا قَیّوم",
    arabic: "يَا حَيُّ يَا قَيُّومُ",
    translation: "ای زندهٔ جاوید، ای پاینده و برپادارندهٔ هستی.",
    benefit: "از نام‌های بزرگ خداوند در نیایش‌ها برای زنده شدن دل و استواری در کارها.",
    source: "مفاتیح الجنان (ادعیهٔ مأثوره)",
    category: "گشایش و حاجت",
    dailyGoal: 100,
    daysGoal: 14,
  },
  {
    id: "preset-ya-arham",
    title: "یا أَرحَمَ الرّاحِمین",
    arabic: "يَا أَرْحَمَ الرَّاحِمِينَ",
    translation: "ای مهربان‌ترینِ مهربانان.",
    benefit: "برای طلب رحمت، مهربانی و آمرزش الهی و پیش از بیان حاجت.",
    source: "الکافی، ج ۲؛ مفاتیح الجنان",
    category: "استغفار",
    dailyGoal: 100,
    daysGoal: 10,
  },
  {
    id: "preset-ya-latif",
    title: "یا لَطیف",
    arabic: "يَا لَطِيفُ",
    translation: "ای بسیار باریک‌بین و مهربان (دارای لطف پنهان).",
    benefit: "از اسماء حسنای الهی؛ برای طلب لطف و گشایش آرام در امور.",
    source: "قرآن کریم، سورهٔ شوری، آیهٔ ۱۹ (از اسماء حسنی)",
    category: "گشایش و حاجت",
    dailyGoal: 129,
    daysGoal: 14,
  },
];

export const QUICK_DAILY_COUNTS = [1, 7, 14, 34, 70, 100, 400];
export const QUICK_DAYS_COUNTS = [1, 7, 10, 14, 30, 40];

export type CustomDhikrStats = {
  todayCount: number;
  todayRemaining: number;
  todayPct: number;
  todayDone: boolean;
  totalCount: number;
  totalGoal: number;
  totalRemaining: number;
  totalPct: number;
  completedDays: number;
  activeDays: number;
  daysRemaining: number;
  daysPct: number;
  allDaysDone: boolean;
  streak: number;
};

export function customDhikrStats(
  per: Record<string, number> | undefined,
  item: CustomDhikr,
  today: string
): CustomDhikrStats {
  const map = per ?? {};
  const entries = Object.entries(map);
  const dailyGoal = Math.max(1, item.dailyGoal || 1);
  const daysGoal = Math.max(1, item.daysGoal || 1);
  const totalGoal =
    item.totalGoal && item.totalGoal > 0 ? item.totalGoal : dailyGoal * daysGoal;

  const todayCount = map[today] ?? 0;
  const totalCount = entries.reduce((sum, [, v]) => sum + Math.max(0, v || 0), 0);
  const activeDays = entries.filter(([, v]) => (v || 0) > 0).length;
  const completedDays = entries.filter(([, v]) => (v || 0) >= dailyGoal).length;

  // محاسبهٔ روزهای متوالیِ تکمیل‌شده تا امروز (یا دیروز اگر امروز هنوز تمام نشده)
  let streak = 0;
  const base = fromKey(today);
  const startOffset = todayCount >= dailyGoal ? 0 : -1;
  for (let i = 0; i < 365; i++) {
    const k = keyOf(addDays(base, startOffset - i));
    if ((map[k] ?? 0) >= dailyGoal) streak += 1;
    else break;
  }

  return {
    todayCount,
    todayRemaining: Math.max(dailyGoal - todayCount, 0),
    todayPct: Math.min(todayCount / dailyGoal, 1),
    todayDone: todayCount >= dailyGoal,
    totalCount,
    totalGoal,
    totalRemaining: Math.max(totalGoal - totalCount, 0),
    totalPct: Math.min(totalCount / totalGoal, 1),
    completedDays,
    activeDays,
    daysRemaining: Math.max(daysGoal - completedDays, 0),
    daysPct: Math.min(completedDays / daysGoal, 1),
    allDaysDone: completedDays >= daysGoal,
    streak,
  };
}
