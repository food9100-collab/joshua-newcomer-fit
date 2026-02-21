import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import type { BookSlug } from "@/lib/books";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) {
      return NextResponse.json({ error: "Missing SUPABASE env vars" }, { status: 500 });
    }

    const supabase = createClient(url, key);

    // ✅ chapter_stats에서 book/chapter/count 가져오기
    const { data, error } = await supabase
      .from("chapter_stats")
      .select("book, chapter, count");

    if (error) {
      return NextResponse.json({ error: `stats load failed: ${error.message}` }, { status: 500 });
    }

    // ✅ 117장 전체 items 생성 (없는 건 count=0)
    const items: Array<{ book: BookSlug; chapter: number; count: number }> = [];
    for (const book of Object.keys(BOOK_CHAPTERS) as BookSlug[]) {
      for (let ch = 1; ch <= BOOK_CHAPTERS[book]; ch++) {
        items.push({ book, chapter: ch, count: 0 });
      }
    }

    // ✅ DB 결과를 맵으로 만든 뒤 items에 반영
    const byKey = new Map<string, number>();
    for (const row of data ?? []) {
      const b = row.book;
      const c = Number(row.chapter);
      const cnt = Number(row.count ?? 0);

      if (isBookSlug(b) && Number.isInteger(c)) {
        byKey.set(`${b}:${c}`, cnt);
      }
    }

    for (const item of items) {
      item.count = byKey.get(`${item.book}:${item.chapter}`) ?? 0;
    }

    // ✅ 완료 장수(한 명이라도 인증한 장 수)
    const completedChapters = items.reduce((acc, it) => acc + (it.count > 0 ? 1 : 0), 0);
    const totalChapters = items.length;

    // ✅ HomeClient가 기대하는 키 이름으로 반환
    return NextResponse.json({
      items,
      completedChapters,
      totalChapters,
    });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "unknown" }, { status: 500 });
  }
}