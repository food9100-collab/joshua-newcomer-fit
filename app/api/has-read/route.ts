import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type BookCode = "mat" | "mrk" | "luk" | "jhn" | "act";
function isBookCode(v: unknown): v is BookCode {
  return v === "mat" || v === "mrk" || v === "luk" || v === "jhn" || v === "act";
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const book = body?.book;
    const chapter = Number(body?.chapter);
    const group_name = String(body?.group_name ?? "").trim();
    const order_name = String(body?.order_name ?? "").trim();
    const person_name = String(body?.person_name ?? "").trim();

    if (!isBookCode(book)) return NextResponse.json({ ok: false }, { status: 400 });
    if (!Number.isInteger(chapter) || chapter < 1) return NextResponse.json({ ok: false }, { status: 400 });

    // 입력이 비어있으면 "미인증"으로 취급
    if (!group_name || !order_name || !person_name) {
      return NextResponse.json({ ok: true, has: false });
    }

    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) return NextResponse.json({ ok: false }, { status: 500 });

    const supabase = createClient(url, key);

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