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

function bad(message: string, status = 400, extra?: any) {
  return NextResponse.json({ ok: false, message, extra }, { status });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const book = body?.book;
    const chapter = Number(body?.chapter);

    const group_name = String(body?.group_name ?? "").trim();
    const order_name = String(body?.order_name ?? "").trim();
    const person_name = String(body?.person_name ?? "").trim();
    const confessed = Boolean(body?.confessed);

    if (!confessed) return bad("체크박스를 확인해 주세요.", 400);
    if (!isBookCode(book)) return bad("책 코드가 올바르지 않아요.", 400);

    const maxCh = BOOK_CHAPTERS[book];
    if (!Number.isInteger(chapter) || chapter < 1 || chapter > maxCh) {
      return bad("장 번호가 올바르지 않아요.", 400);
    }
    if (!group_name || !order_name || !person_name) {
      return bad("다락방/소속순/이름을 모두 입력해 주세요.", 400);
    }

    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) {
      return bad("서버 환경변수(SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY)가 없습니다.", 500);
    }

    const supabase = createClient(url, key);

const { data, error } = await supabase
  .from("readings")
  .upsert(
    { book, chapter, group_name, order_name, person_name },
    { onConflict: "book,chapter,group_name,order_name,person_name" }
  )
  .select("id")
  .single();

if (error) {
  return bad(`저장 실패: ${error.message}`, 500, { code: error.code, details: error.details });
}

// ✅ chapter_stats 갱신: book+chapter의 읽은 사람 수를 다시 계산해서 count에 반영
const { count, error: countError } = await supabase
  .from("readings")
  .select("*", { count: "exact", head: true })
  .eq("book", book)
  .eq("chapter", chapter);

if (countError) {
  return bad(`통계 계산 실패: ${countError.message}`, 500, {
    code: countError.code,
    details: countError.details,
  });
}

const { error: statsError } = await supabase
  .from("chapter_stats")
  .upsert({ book, chapter, count: count ?? 0 }, { onConflict: "book,chapter" });

if (statsError) {
  return bad(`통계 저장 실패: ${statsError.message}`, 500, {
    code: statsError.code,
    details: statsError.details,
  });
}

// 여기서 ok return
return NextResponse.json({ ok: true, id: data?.id ?? null, count: count ?? 0 });
    return NextResponse.json({ ok: true, id: data?.id ?? null });
  } catch (e: any) {
    return bad(`서버 오류: ${e?.message ?? "unknown"}`, 500);
  }
}