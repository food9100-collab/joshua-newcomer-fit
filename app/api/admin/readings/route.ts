import { NextRequest, NextResponse } from "next/server";

import { hasAdminSession } from "@/lib/admin-auth";
import { isBookSlug, isValidChapter, type BookSlug } from "@/lib/books";
import { getSupabaseAdminClient } from "@/lib/supabase-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function normalizeBookCode(value: unknown): BookSlug | null {
  if (typeof value !== "string") {
    return null;
  }

  const normalized = value.trim().toLowerCase();
  if (isBookSlug(normalized)) {
    return normalized;
  }

  if (normalized.startsWith("mat") || normalized.startsWith("matt")) return "mat";
  if (normalized.startsWith("mrk") || normalized.startsWith("mark")) return "mrk";
  if (normalized.startsWith("luk") || normalized.startsWith("luke")) return "luk";
  if (normalized.startsWith("jhn") || normalized.startsWith("joh")) return "jhn";
  if (normalized.startsWith("act")) return "act";
  if (normalized.includes("마태")) return "mat";
  if (normalized.includes("마가")) return "mrk";
  if (normalized.includes("누가")) return "luk";
  if (normalized.includes("요한")) return "jhn";
  if (normalized.includes("사도")) return "act";

  return null;
}

export async function GET(request: NextRequest) {
  try {
    if (!hasAdminSession(request)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const bookParam = searchParams.get("book");
    const chapterParam = searchParams.get("chapter");

    let filterBook: BookSlug | null = null;
    let filterChapter: number | null = null;

    if (bookParam) {
      if (!isBookSlug(bookParam)) {
        return NextResponse.json({ error: "유효하지 않은 book 쿼리입니다." }, { status: 400 });
      }
      filterBook = bookParam;
    }

    if (chapterParam) {
      if (!filterBook) {
        return NextResponse.json({ error: "chapter 조회에는 book 쿼리가 필요합니다." }, { status: 400 });
      }
      const parsedChapter = Number.parseInt(chapterParam, 10);
      if (!Number.isInteger(parsedChapter) || !isValidChapter(filterBook, parsedChapter)) {
        return NextResponse.json({ error: "유효하지 않은 chapter 쿼리입니다." }, { status: 400 });
      }
      filterChapter = parsedChapter;
    }

    const supabase = getSupabaseAdminClient();
    let query = supabase
      .from("readings")
      .select("id,book,chapter,group_name,order_name,person_name,created_at")
      .order("created_at", { ascending: false });

    // 책 코드는 과거 데이터 형식 편차(대문자/공백/영문이름 등)가 있을 수 있어
    // DB에서 엄격 필터하지 않고 애플리케이션에서 정규화 후 필터한다.
    if (filterChapter) {
      query = query.eq("chapter", filterChapter);
    }

    const { data, error } = await query;

    if (error) {
      return NextResponse.json({ error: "기록 조회 중 DB 오류가 발생했습니다." }, { status: 500 });
    }

    const items = (data ?? [])
      .map((row) => {
        const normalizedBook = normalizeBookCode(row.book);
        return {
          id: String(row.id),
          rawBook: typeof row.book === "string" ? row.book : "",
          normalizedBook,
          chapter: Number(row.chapter),
          groupName: String(row.group_name ?? ""),
          orderName: String(row.order_name ?? ""),
          personName: String(row.person_name ?? ""),
          createdAt: String(row.created_at ?? "")
        };
      })
      .filter((row) => {
        if (!Number.isInteger(row.chapter) || row.chapter < 1) {
          return false;
        }
        if (filterBook && row.normalizedBook !== filterBook) {
          return false;
        }
        return true;
      })
      .map((row) => ({
        id: row.id,
        book: row.normalizedBook ?? row.rawBook,
        chapter: row.chapter,
        groupName: row.groupName,
        orderName: row.orderName,
        personName: row.personName,
        createdAt: row.createdAt
      }));

    return NextResponse.json({ items });
  } catch (routeError) {
    return NextResponse.json(
      {
        error: routeError instanceof Error ? routeError.message : "알 수 없는 오류가 발생했습니다."
      },
      { status: 500 }
    );
  }
}
