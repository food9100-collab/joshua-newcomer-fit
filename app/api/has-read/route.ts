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

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;

    const book = typeof body?.book === "string" ? body.book.toLowerCase().trim() : "";
    const chapter = Number(body?.chapter);
    const group_name = typeof body?.group_name === "string" ? body.group_name.trim() : "";
    const order_name = typeof body?.order_name === "string" ? body.order_name.trim() : "";
    const person_name = typeof body?.person_name === "string" ? body.person_name.trim() : "";

    if (!isBookCode(book)) return NextResponse.json({ ok: false }, { status: 400 });
    if (!Number.isInteger(chapter) || chapter < 1 || chapter > BOOK_CHAPTERS[book]) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    // 입력이 비어있으면 "미인증"으로 취급
    if (!group_name || !order_name || !person_name) {
      return NextResponse.json({ ok: true, has: false });
    }

    const supabase = getSupabaseAdminClient();

    const { data, error } = await supabase
      .from("readings")
      .select("id")
      .eq("book", book)
      .eq("chapter", chapter)
      .eq("group_name", group_name)
      .eq("order_name", order_name)
      .eq("person_name", person_name)
      .maybeSingle();

    if (error) return NextResponse.json({ ok: false, message: error.message }, { status: 500 });

    return NextResponse.json({ ok: true, has: !!data });
  } catch (e: any) {
    return NextResponse.json({ ok: false, message: e?.message ?? "unknown" }, { status: 500 });
  }
}
