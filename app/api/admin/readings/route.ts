import { NextRequest, NextResponse } from "next/server";

import { hasAdminSession } from "@/lib/admin-auth";
import { isBookSlug } from "@/lib/books";
import { getSupabaseAdminClient } from "@/lib/supabase-server";
import { parseQueryBookAndChapter } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    if (!hasAdminSession(request)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const parsed = parseQueryBookAndChapter(searchParams.get("book"), searchParams.get("chapter"));

    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    const supabase = getSupabaseAdminClient();

    const { data, error } = await supabase
      .from("readings")
      .select("id,book,chapter,group_name,order_name,person_name,created_at")
      .eq("book", parsed.book)
      .eq("chapter", parsed.chapter)
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: "기록 조회 중 DB 오류가 발생했습니다." }, { status: 500 });
    }

    const items = (data ?? [])
      .filter((row): row is { id: string; book: string; chapter: number; group_name: string; order_name: string; person_name: string; created_at: string } =>
        isBookSlug(row.book)
      )
      .map((row) => ({
        id: row.id,
        book: row.book,
        chapter: row.chapter,
        groupName: row.group_name,
        orderName: row.order_name,
        personName: row.person_name,
        createdAt: row.created_at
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
