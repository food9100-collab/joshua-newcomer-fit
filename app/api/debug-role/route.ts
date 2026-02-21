import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function decodeJwtRole(jwt: string | undefined) {
  if (!jwt) return { ok: false, reason: "missing" };

  const parts = jwt.split(".");
  if (parts.length < 2) return { ok: false, reason: "not a jwt" };

  try {
    const payloadJson = Buffer.from(parts[1], "base64").toString("utf8");
    const payload = JSON.parse(payloadJson);
    return {
      ok: true,
      role: payload?.role ?? null,
      iss: payload?.iss ?? null,
      exp: payload?.exp ?? null,
    };
  } catch (e: any) {
    return { ok: false, reason: e?.message ?? "decode failed" };
  }
}

export async function GET() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  return NextResponse.json({
    supabaseUrl: url ?? null,
    keyInfo: {
      present: Boolean(key),
      length: key?.length ?? 0,
      jwt: decodeJwtRole(key),
    },
  });
}