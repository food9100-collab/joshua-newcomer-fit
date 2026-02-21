import { NextResponse } from "next/server";

import { getSupabaseAdminClient } from "@/lib/supabase-server";
import { validateReadingPayload } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const payload = (await request.json().catch(() => null)) as unknown;
    const parsed = validateReadingPayload(payload);

    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    const supabase = getSupabaseAdminClient();

    const { error } = await supabase.from("readings").insert({
      book: parsed.data.book,
      chapter: parsed.data.chapter,
      group_name: parsed.data.groupName,
      order_name: parsed.data.orderName,
      person_name: parsed.data.personName
    });

    if (error) {
      return NextResponse.json({ error: "인증 저장 중 DB 오류가 발생했습니다." }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (routeError) {
    return NextResponse.json(
      {
        error: routeError instanceof Error ? routeError.message : "알 수 없는 오류가 발생했습니다."
      },
      { status: 500 }
    );
  }
}
