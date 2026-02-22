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
  if (isBookSlug(normalized)) return normalized;
  if (normalized.startsWith("mat") || normalized.startsWith("matt") || normalized.includes("마태")) return "mat";
  if (normalized.startsWith("mrk") || normalized.startsWith("mark") || normalized.includes("마가")) return "mrk";
  if (normalized.startsWith("luk") || normalized.startsWith("luke") || normalized.includes("누가")) return "luk";
  if (normalized.startsWith("jhn") || normalized.startsWith("joh") || normalized.includes("요한")) return "jhn";
  if (normalized.startsWith("act") || normalized.includes("사도")) return "act";
  return null;
}

function csvEscape(value: unknown): string {
  const source = String(value ?? "");
  if (/[",\n]/.test(source)) {
    return `"${source.replace(/"/g, '""')}"`;
  }
  return source;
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
      .select("created_at,book,chapter,group_name,order_name,person_name")
      .order("created_at", { ascending: false });

    // 과거 데이터의 book 값 편차를 고려해 책 필터는 애플리케이션 레벨에서 정규화 후 적용
    if (filterChapter) {
      query = query.eq("chapter", filterChapter);
    }

    const { data, error } = await query;

    if (error) {
      return NextResponse.json({ error: "CSV 생성 중 DB 오류가 발생했습니다." }, { status: 500 });
    }

    const lines = ["created_at,book,chapter,group_name,order_name,person_name"];

    const filteredRows = (data ?? []).filter((row) => {
      if (!filterBook) return true;
      return normalizeBookCode(row.book) === filterBook;
    });

    for (const row of filteredRows) {
      lines.push(
        [
          csvEscape(row.created_at),
          csvEscape(row.book),
          csvEscape(row.chapter),
          csvEscape(row.group_name),
          csvEscape(row.order_name),
          csvEscape(row.person_name)
        ].join(",")
      );
    }

    const now = new Date();
    const dateSuffix = now.toISOString().slice(0, 10);
    const fileSuffix = filterBook && filterChapter ? `${filterBook}-${filterChapter}` : filterBook ? `${filterBook}-all` : "all";
    const filename = `readings-${fileSuffix}-${dateSuffix}.csv`;

    return new NextResponse(`\uFEFF${lines.join("\n")}`, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename=\"${filename}\"`
      }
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
