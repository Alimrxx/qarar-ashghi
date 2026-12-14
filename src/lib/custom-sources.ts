/* پخش مستقیم دلخواه (غیر یوتیوب) برای هر حرم — ذخیره‌شده روی همین دستگاه */

export type CustomKind = "hls" | "iframe";

export type CustomSource = {
  id: string;
  /** شناسهٔ حرم (مثل imam-ali یا imam-reza) */
  shrineId: string;
  label: string;
  kind: CustomKind;
  url: string;
  createdAt: number;
};

export const CUSTOM_SOURCES_KEY = "qarar-ashghi:custom-streams-v1";

export type ParsedCustomUrl =
  | { ok: true; url: string; kind: CustomKind; suggestedLabel: string }
  | { ok: false; error: string };

/** اعتبارسنجی و تشخیص نوع لینک مستقیم (HLS یا صفحهٔ پخش/امبد) */
export function parseCustomStreamUrl(raw: string): ParsedCustomUrl {
  const input = raw.trim();
  if (!input) return { ok: false, error: "لینک پخش را وارد کنید." };

  let u: URL;
  try {
    u = new URL(input);
  } catch {
    return { ok: false, error: "قالب لینک درست نیست؛ لینک باید با https:// شروع شود." };
  }

  if (u.protocol !== "https:") {
    return {
      ok: false,
      error: "به‌دلیل امنیت مرورگر، فقط لینک‌های https:// در پخش‌کنندهٔ داخلی قابل پخش‌اند.",
    };
  }

  const host = u.hostname.replace(/^www\./, "").toLowerCase();
  if (host === "youtube.com" || host === "youtu.be" || host === "m.youtube.com") {
    return {
      ok: false,
      error:
        "لینک‌های یوتیوب در فهرست سرورهای یوتیوب همین حرم قرار دارند؛ این بخش را برای لینک‌های غیر یوتیوب (HLS یا صفحهٔ پخش) استفاده کنید.",
    };
  }

  const path = `${u.pathname}${u.search}`.toLowerCase();
  const suggestedLabel = `${u.hostname.replace(/^www\./, "")}`;

  // ۱) صفحات امبد/پلیر (آپارات، تکیه، embed، iframe، player) → فریم داخلی
  const isEmbedPage =
    /(embed|iframe|player)/i.test(path) ||
    host.includes("aparat.com") ||
    host.includes("aparat.ir") ||
    host.includes("tekye.net");
  if (isEmbedPage) {
    return { ok: true, url: u.href, kind: "iframe", suggestedLabel };
  }

  // ۲) پلی‌لیست HLS: پسوند m3u8 یا نشانهٔ hls در مسیر → پخش مستقیم با hls.js
  if (
    path.includes(".m3u8") ||
    /(^|[./_-])(hls|m3u8)($|[./_-])/.test(path)
  ) {
    return { ok: true, url: u.href, kind: "hls", suggestedLabel };
  }

  // ۳) سایر نشانی‌ها (مثل صفحهٔ /live/...) به‌صورت فریم داخلی امتحان می‌شوند
  return { ok: true, url: u.href, kind: "iframe", suggestedLabel };
}

export function loadCustomSources(): CustomSource[] {
  try {
    const raw = localStorage.getItem(CUSTOM_SOURCES_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (x): x is CustomSource =>
          !!x &&
          typeof x === "object" &&
          typeof (x as CustomSource).id === "string" &&
          typeof (x as CustomSource).shrineId === "string" &&
          typeof (x as CustomSource).url === "string" &&
          ((x as CustomSource).kind === "hls" || (x as CustomSource).kind === "iframe")
      )
      .map((x) => ({
        id: x.id,
        shrineId: x.shrineId,
        label: typeof x.label === "string" && x.label.trim() ? x.label : "پخش مستقیم دلخواه",
        kind: x.kind,
        url: x.url,
        createdAt: typeof x.createdAt === "number" ? x.createdAt : Date.now(),
      }));
  } catch {
    return [];
  }
}

export function saveCustomSources(list: CustomSource[]): void {
  try {
    localStorage.setItem(CUSTOM_SOURCES_KEY, JSON.stringify(list));
  } catch {
    /* حافظه پر است یا دسترسی محدود است */
  }
}
