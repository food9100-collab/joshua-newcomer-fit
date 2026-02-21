import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import CertFormClient from "./CertFormClient";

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

function getServerSupabase() {
  return createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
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
  const supabase = getServerSupabase();

  let passageContent = "";
  if (mode === "ADMIN_TEXT") {
    const { data, error } = await supabase
      .from("passages")
      .select("content")
      .eq("book", book)
      .eq("chapter", chapter)
      .maybeSingle();

    if (!error && data?.content) passageContent = String(data.content);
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
        passageContent ? (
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