import { NextResponse } from "next/server";
import { getSupabaseAdminClient } from "@/lib/supabase-server";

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

function bad(message: string, status = 400, extra?: any) {
  return NextResponse.json({ ok: false, message, extra }, { status });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;

    const book = typeof body?.book === "string" ? body.book.toLowerCase().trim() : "";
    const chapter = Number(body?.chapter);

    const group_name = typeof body?.group_name === "string" ? body.group_name.trim() : "";
    const order_name = typeof body?.order_name === "string" ? body.order_name.trim() : "";
    const person_name = typeof body?.person_name === "string" ? body.person_name.trim() : "";
    const confessed = body?.confessed === true;

    if (!confessed) return bad("체크박스를 확인해 주세요.", 400);
    if (!isBookCode(book)) return bad("책 코드가 올바르지 않아요.", 400);

    const maxCh = BOOK_CHAPTERS[book];
    if (!Number.isInteger(chapter) || chapter < 1 || chapter > maxCh) {
      return bad("장 번호가 올바르지 않아요.", 400);
    }
    if (!group_name || !order_name || !person_name) {
      return bad("다락방/소속순/이름을 모두 입력해 주세요.", 400);
    }

    const supabase = getSupabaseAdminClient();

    // ✅ 중복이어도 OK (같은 사람/같은 장은 1번만)
    const { error } = await supabase
      .from("readings")
      .upsert(
        { book, chapter, group_name, order_name, person_name },
        { onConflict: "book,chapter,group_name,order_name,person_name" }
      );

    if (error) {
      return bad(`저장 실패: ${error.message}`, 500, { code: error.code, details: error.details });
    }

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return bad(`서버 오류: ${e?.message ?? "unknown"}`, 500);
  }
}
