import { NextRequest, NextResponse } from "next/server";

import { hasAdminSession } from "@/lib/admin-auth";
import { getSupabaseAdminClient } from "@/lib/supabase-server";
import { parseQueryBookAndChapter, validatePassagePayload } from "@/lib/validation";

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

export async function POST(request: NextRequest) {
  try {
    if (!hasAdminSession(request)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = (await request.json().catch(() => null)) as unknown;
    const parsed = validatePassagePayload(payload);

    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    const supabase = getSupabaseAdminClient();

    const { data, error } = await supabase
      .from("passages")
      .upsert(
        {
          book: parsed.data.book,
          chapter: parsed.data.chapter,
          content: parsed.data.content,
          updated_at: new Date().toISOString()
        },
        {
          onConflict: "book,chapter"
        }
      )
      .select("book,chapter,content,updated_at")
      .single();

    if (error) {
      return NextResponse.json({ error: "본문 저장 중 DB 오류가 발생했습니다." }, { status: 500 });
    }

    return NextResponse.json({
      book: data.book,
      chapter: data.chapter,
      content: data.content,
      updatedAt: data.updated_at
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
