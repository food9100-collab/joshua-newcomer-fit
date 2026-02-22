import { NextRequest, NextResponse } from "next/server";

import { hasAdminSession } from "@/lib/admin-auth";
import { getSupabaseAdminClient } from "@/lib/supabase-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    if (!hasAdminSession(request)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = (await request.json().catch(() => null)) as { confirm?: unknown } | null;
    if (payload?.confirm !== true) {
      return NextResponse.json({ error: "confirm=true 가 필요합니다." }, { status: 400 });
    }

    const supabase = getSupabaseAdminClient();

    const { count: beforeCount, error: beforeError } = await supabase
      .from("readings")
      .select("id", { count: "exact", head: true })
      .not("id", "is", null);

    if (beforeError) {
      return NextResponse.json({ error: `초기화 전 조회 실패: ${beforeError.message}` }, { status: 500 });
    }

    const { error } = await supabase.from("readings").delete().not("id", "is", null);

    if (error) {
      return NextResponse.json({ error: `초기화 실패: ${error.message}` }, { status: 500 });
    }

    const { count: afterCount, error: afterError } = await supabase
      .from("readings")
      .select("id", { count: "exact", head: true })
      .not("id", "is", null);

    if (afterError) {
      return NextResponse.json({ error: `초기화 후 검증 실패: ${afterError.message}` }, { status: 500 });
    }

    if ((afterCount ?? 0) > 0) {
      return NextResponse.json(
        { error: `초기화가 완전히 반영되지 않았습니다. 남은 건수: ${afterCount}` },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, deleted: beforeCount ?? 0 });
  } catch (routeError) {
    return NextResponse.json(
      {
        error: routeError instanceof Error ? routeError.message : "알 수 없는 오류가 발생했습니다."
      },
      { status: 500 }
    );
  }
}
