import { NextRequest, NextResponse } from "next/server";

import { getBibleMode } from "@/lib/env";
import { getSupabaseAdminClient } from "@/lib/supabase-server";
import { parseQueryBookAndChapter } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    if (getBibleMode() !== "ADMIN_TEXT") {
      return NextResponse.json({ error: "현재 모드에서는 본문 API를 사용할 수 없습니다." }, { status: 403 });
    }

    const searchParams = request.nextUrl.searchParams;
    const parsed = parseQueryBookAndChapter(searchParams.get("book"), searchParams.get("chapter"));

    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    const supabase = getSupabaseAdminClient();

    const { data, error } = await supabase
      .from("passages")
      .select("book,chapter,content,updated_at")
      .eq("book", parsed.book)
      .eq("chapter", parsed.chapter)
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: "본문 조회 중 DB 오류가 발생했습니다." }, { status: 500 });
    }

    return NextResponse.json({
      book: parsed.book,
      chapter: parsed.chapter,
      content: data?.content ?? null,
      updatedAt: data?.updated_at ?? null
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
