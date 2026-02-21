import { NextRequest, NextResponse } from "next/server";

import { BOOKS, getAllChapters, isBookSlug, type BookSlug } from "@/lib/books";
import { getSupabaseAdminClient } from "@/lib/supabase-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ChapterStatRow = {
  book: BookSlug;
  chapter: number;
  count: number;
};

function buildAllItems(rows: ChapterStatRow[]): ChapterStatRow[] {
  const countMap = new Map<string, number>();

  for (const row of rows) {
    countMap.set(`${row.book}:${row.chapter}`, row.count);
  }

  return BOOKS.flatMap((book) =>
    getAllChapters(book.slug).map((chapter) => ({
      book: book.slug,
      chapter,
      count: countMap.get(`${book.slug}:${chapter}`) ?? 0
    }))
  );
}

function buildBookItems(book: BookSlug, rows: ChapterStatRow[]): ChapterStatRow[] {
  const countMap = new Map<number, number>();

  for (const row of rows) {
    countMap.set(row.chapter, row.count);
  }

  return getAllChapters(book).map((chapter) => ({
    book,
    chapter,
    count: countMap.get(chapter) ?? 0
  }));
}

export async function GET(request: NextRequest) {
  try {
    const searchBook = request.nextUrl.searchParams.get("book");
    const supabase = getSupabaseAdminClient();

    let query = supabase.from("chapter_stats").select("book,chapter,count");

    if (searchBook) {
      if (!isBookSlug(searchBook)) {
        return NextResponse.json({ error: "유효하지 않은 book 쿼리입니다." }, { status: 400 });
      }

      query = query.eq("book", searchBook);
    }

    const { data, error } = await query;

    if (error) {
      return NextResponse.json({ error: "통계 조회 중 DB 오류가 발생했습니다." }, { status: 500 });
    }

    const rawRows = (data ?? []) as Array<{ book: string; chapter: number; count: number }>;
    const rows: ChapterStatRow[] = rawRows
      .filter((item): item is { book: BookSlug; chapter: number; count: number } => isBookSlug(item.book))
      .map((item) => ({
        book: item.book,
        chapter: item.chapter,
        count: Number.isFinite(item.count) ? item.count : 0
      }));

    const items = searchBook ? buildBookItems(searchBook, rows) : buildAllItems(rows);
    const completedChapters = items.filter((item) => item.count > 0).length;

    return NextResponse.json({
      items,
      completedChapters,
      totalChapters: items.length
    });
  } catch (routeError) {
    return NextResponse.json(
      {
        error: routeError instanceof Error ? routeError.message : "알 수 없는 오류가 발생했습니다."
      },
      { status: 500 }
    );
  }
}
