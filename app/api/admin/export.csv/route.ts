import { NextRequest, NextResponse } from "next/server";

import { hasAdminSession } from "@/lib/admin-auth";
import { getSupabaseAdminClient } from "@/lib/supabase-server";
import { parseQueryBookAndChapter } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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
    const book = searchParams.get("book");
    const chapter = searchParams.get("chapter");

    const supabase = getSupabaseAdminClient();
    let query = supabase
      .from("readings")
      .select("created_at,book,chapter,group_name,order_name,person_name")
      .order("created_at", { ascending: false });

    if (book || chapter) {
      const parsed = parseQueryBookAndChapter(book, chapter);
      if (!parsed.ok) {
        return NextResponse.json({ error: parsed.error }, { status: 400 });
      }

      query = query.eq("book", parsed.book).eq("chapter", parsed.chapter);
    }

    const { data, error } = await query;

    if (error) {
      return NextResponse.json({ error: "CSV 생성 중 DB 오류가 발생했습니다." }, { status: 500 });
    }

    const lines = ["created_at,book,chapter,group_name,order_name,person_name"];

    for (const row of data ?? []) {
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
    const fileSuffix = book && chapter ? `${book}-${chapter}` : "all";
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
