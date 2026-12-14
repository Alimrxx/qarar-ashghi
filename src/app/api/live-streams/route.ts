import { NextResponse } from "next/server";
import { LIVE_SHRINES, type StreamKind } from "@/lib/live-shrines";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ResolvedStream = {
  shrineId: string;
  playerId: number;
  kind: StreamKind;
  url: string;
  rawUrl: string;
};

type CacheEntry = {
  expiresAt: number;
  data: Record<string, ResolvedStream>;
};

const CACHE_TTL_MS = 5 * 60 * 1000;
const KNOWN_DEAD_YT_IDS = new Set(["w9Xaksep0so"]);

let cache: CacheEntry | null = null;

function extractYouTubeId(raw: string): string | null {
  try {
    const u = new URL(raw);
    const host = u.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      const id = u.pathname.slice(1).split("/")[0];
      return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
      const v = u.searchParams.get("v");
      if (v && /^[A-Za-z0-9_-]{11}$/.test(v)) return v;
      const parts = u.pathname.split("/").filter(Boolean);
      if ((parts[0] === "embed" || parts[0] === "live") && parts[1]) {
        return /^[A-Za-z0-9_-]{11}$/.test(parts[1]) ? parts[1] : null;
      }
    }
  } catch {
    return null;
  }
  return null;
}

function normalizeSource(rawUrl: string, rawType: string): { kind: StreamKind; url: string } | null {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:") return null;

  const lower = parsed.href.toLowerCase();
  const ytId = extractYouTubeId(parsed.href);
  if (ytId) {
    if (KNOWN_DEAD_YT_IDS.has(ytId)) return null;
    return {
      kind: "youtube",
      url: `https://www.youtube.com/embed/${ytId}?rel=0`,
    };
  }
  if (
    lower.includes("youtube.com/embed/live_stream") &&
    parsed.searchParams.get("channel")
  ) {
    const ch = parsed.searchParams.get("channel")!;
    if (!/^UC[A-Za-z0-9_-]{20,30}$/.test(ch)) return null;
    return {
      kind: "youtube",
      url: `https://www.youtube.com/embed/live_stream?channel=${ch}&autoplay=1&rel=0`,
    };
  }
  if (
    lower.includes(".m3u8") ||
    rawType.toLowerCase().includes("mpegurl")
  ) {
    return { kind: "hls", url: parsed.href };
  }
  return null;
}

async function fetchPlayerSource(
  shrineId: string,
  playerId: number
): Promise<ResolvedStream | null> {
  const endpoint = `https://www.alharamlive.com/index.php?option=com_yendifvideoshare&view=player&id=${playerId}&format=raw`;
  try {
    const res = await fetch(endpoint, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml",
      },
      signal: AbortSignal.timeout(6000),
      cache: "no-store",
    });
    if (!res.ok) return null;
    const html = await res.text();
    const match = html.match(/<source\b([^>]+)>/i);
    if (!match) return null;
    const attrs = match[1];
    const src = attrs.match(/\bsrc=["']([^"']+)["']/i)?.[1];
    const type = attrs.match(/\btype=["']([^"']+)["']/i)?.[1] ?? "";
    if (!src) return null;
    const norm = normalizeSource(src, type);
    if (!norm) return null;
    return {
      shrineId,
      playerId,
      kind: norm.kind,
      url: norm.url,
      rawUrl: src,
    };
  } catch {
    return null;
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const force = searchParams.get("refresh") === "1";

  if (!force && cache && Date.now() < cache.expiresAt) {
    return NextResponse.json({
      ok: true,
      cached: true,
      streams: cache.data,
    });
  }

  const results = await Promise.all(
    LIVE_SHRINES.map((s) => fetchPlayerSource(s.id, s.alharamPlayerId))
  );

  const data: Record<string, ResolvedStream> = {};
  for (const item of results) {
    if (item) data[item.shrineId] = item;
  }

  if (Object.keys(data).length > 0) {
    cache = { expiresAt: Date.now() + CACHE_TTL_MS, data };
  }

  return NextResponse.json({
    ok: Object.keys(data).length > 0,
    cached: false,
    streams: data,
  });
}
