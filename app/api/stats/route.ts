import { NextResponse } from "next/server";
import type { BookSlug } from "@/lib/books";
import { getSupabaseAdminClient } from "@/lib/supabase-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const BOOK_CHAPTERS: Record<BookSlug, number> = {
  mat: 28,
  mrk: 16,
  luk: 24,
  jhn: 21,
  act: 28,
};

function isBookSlug(v: unknown): v is BookSlug {
  return v === "mat" || v === "mrk" || v === "luk" || v === "jhn" || v === "act";
}

export async function GET() {
  try {
    const supabase = getSupabaseAdminClient();

    // ✅ 핵심: chapter_stats가 아니라 readings를 읽어서 "항상" 최신 집계
    const { data: rows, error } = await supabase.from("readings").select("book, chapter");
    if (error) {
      return NextResponse.json({ error: `readings load failed: ${error.message}` }, { status: 500 });
    }

    // 117장 전체 items 생성 (없는 건 count=0)
    const items: Array<{ book: BookSlug; chapter: number; count: number }> = [];
    for (const book of Object.keys(BOOK_CHAPTERS) as BookSlug[]) {
      for (let ch = 1; ch <= BOOK_CHAPTERS[book]; ch++) {
        items.push({ book, chapter: ch, count: 0 });
      }
    }

    // readings를 key별로 카운트
    const byKey = new Map<string, number>();
    for (const r of rows ?? []) {
      const b = r.book;
      const c = Number(r.chapter);
      if (!isBookSlug(b) || !Number.isInteger(c)) continue;
      const k = `${b}:${c}`;
      byKey.set(k, (byKey.get(k) ?? 0) + 1);
    }

    // items에 반영
    for (const it of items) {
      it.count = byKey.get(`${it.book}:${it.chapter}`) ?? 0;
    }

    const completedChapters = items.reduce((acc, it) => acc + (it.count > 0 ? 1 : 0), 0);
    const totalChapters = items.length;

    return NextResponse.json(
      { items, completedChapters, totalChapters },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
          Pragma: "no-cache",
          Expires: "0"
        }
      }
    );
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "unknown" }, { status: 500 });
  }
}
