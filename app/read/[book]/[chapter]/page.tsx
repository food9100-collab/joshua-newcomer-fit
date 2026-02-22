import Link from "next/link";
import { notFound } from "next/navigation";
import CertFormClient from "./CertFormClient";
import { getSupabaseAdminClient } from "@/lib/supabase-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type BookCode = "mat" | "mrk" | "luk" | "jhn" | "act";

const BOOK_LABEL: Record<BookCode, string> = {
  mat: "마태복음",
  mrk: "마가복음",
  luk: "누가복음",
  jhn: "요한복음",
  act: "사도행전",
};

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

function safeInt(v: unknown) {
  const n = Number(v);
  return Number.isInteger(n) ? n : NaN;
}

export default async function ReadPage({
  params,
}: {
  params: { book: string; chapter: string };
}) {
  const bookRaw = (params?.book ?? "").toLowerCase().trim();
  const chapterRaw = params?.chapter ?? "";
  const chapter = safeInt(chapterRaw);

  if (!isBookCode(bookRaw)) notFound();
  const book: BookCode = bookRaw;

  const maxCh = BOOK_CHAPTERS[book];
  if (!Number.isInteger(chapter) || chapter < 1 || chapter > maxCh) notFound();

  const mode = (process.env.BIBLE_MODE ?? "").toUpperCase();
  let passageContent = "";
  let passageLoadError: string | null = null;
  if (mode === "ADMIN_TEXT") {
    try {
      const supabase = getSupabaseAdminClient();
      const { data, error } = await supabase
        .from("passages")
        .select("book,content")
        .eq("chapter", chapter)
        .in("book", [book, book.toUpperCase()]);

      if (error) {
        passageLoadError = `본문 조회 실패: ${error.message}`;
      } else {
        const rows = data ?? [];
        const preferred =
          rows.find((row) => row.book === book) ??
          rows.find((row) => typeof row.content === "string" && row.content.trim()) ??
          rows[0];

        if (preferred?.content) {
          passageContent = String(preferred.content);
        }
      }
    } catch (e: any) {
      passageLoadError = `본문 조회 실패: ${e?.message ?? "unknown"}`;
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center rounded-md border px-3 py-2 text-sm hover:bg-gray-50"
        >
          ← 홈으로
        </Link>

        <div className="text-sm text-gray-600">
          {BOOK_LABEL[book]} {chapter}장
        </div>
      </div>

      <h1 className="mb-4 text-xl font-semibold">
        {BOOK_LABEL[book]} {chapter}장
      </h1>

      {mode === "ADMIN_TEXT" ? (
        passageLoadError ? (
          <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {passageLoadError}
          </div>
        ) : passageContent ? (
          <article className="whitespace-pre-wrap leading-7 text-gray-900">
            {passageContent}
          </article>
        ) : (
          <div className="rounded-md border bg-yellow-50 px-4 py-3 text-sm text-yellow-900">
            아직 이 장의 본문이 입력되지 않았어요. (관리자 페이지에서 본문을 입력해 주세요)
          </div>
        )
      ) : (
        <div className="rounded-md border bg-gray-50 px-4 py-3 text-sm text-gray-700">
          현재 BIBLE_MODE가 ADMIN_TEXT가 아닙니다. (환경변수 BIBLE_MODE=ADMIN_TEXT 확인)
        </div>
      )}

      {/* ✅ 인증 폼 (클라이언트) */}
      <CertFormClient book={book} chapter={chapter} />
    </div>
  );
}
