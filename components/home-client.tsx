import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type BookCode = "mat" | "mrk" | "luk" | "jhn" | "act";

const BOOK_CHAPTERS: Record<BookCode, number> = {
  mat: 28,
  mrk: 16,
  luk: 24,
  jhn: 21,
  act: 28,
};

function isBookCode(v: unknown): v is BookCode {
  return v === "mat" || v === "mrk" || v === "luk" || v === "jhn" || v === "act";
}

export async function GET() {
  try {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) {
      return NextResponse.json(
        { error: "Missing SUPABASE env vars" },
        { status: 500 }
      );
    }

    const supabase = createClient(url, key);

    // ✅ chapter_stats에서 book/chapter/count 읽기
    const { data, error } = await supabase
      .from("chapter_stats")
      .select("book, chapter, count");

    if (error) {
      return NextResponse.json(
        { error: `stats load failed: ${error.message}` },
        { status: 500 }
      );
    }

    // ✅ 홈이 기대하는 items 형태로 변환 (모든 장을 생성하고, 없는 건 count=0)
    const items: Array<{ book: BookCode; chapter: number; count: number }> = [];

    for (const bookKey of Object.keys(BOOK_CHAPTERS) as BookCode[]) {
      const maxCh = BOOK_CHAPTERS[bookKey];
      for (let ch = 1; ch <= maxCh; ch++) {
        items.push({ book: bookKey, chapter: ch, count: 0 });
      }
    }

    // data를 map으로 만들어 채우기
    const byKey = new Map<string, number>();
    for (const row of data ?? []) {
      const b = row.book;
      const c = Number(row.chapter);
      const cnt = Number(row.count ?? 0);
      if (isBookCode(b) && Number.isInteger(c)) {
        byKey.set(`${b}:${c}`, cnt);
      }
    }

    for (const item of items) {
      item.count = byKey.get(`${item.book}:${item.chapter}`) ?? 0;
    }

    const completedChapters = items.reduce((acc, it) => acc + (it.count > 0 ? 1 : 0), 0);
    const totalChapters = items.length;

    return NextResponse.json({
      completedChapters,
      totalChapters,
      items,
    });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message ?? "unknown" },
      { status: 500 }
    );
  }
}