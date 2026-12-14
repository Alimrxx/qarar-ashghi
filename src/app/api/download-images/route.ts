import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const zipPath = path.join(
      process.cwd(),
      "public",
      "qarar-ashghi-images.zip"
    );
    const data = await readFile(zipPath);
    return new NextResponse(new Uint8Array(data), {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": 'attachment; filename="qarar-ashghi-images.zip"',
        "Content-Length": String(data.byteLength),
        "Cache-Control": "public, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "فایل زیپ تصاویر یافت نشد." },
      { status: 404 }
    );
  }
}
