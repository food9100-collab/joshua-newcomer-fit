import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type BookCode = "mat" | "mrk" | "luk" | "jhn" | "act";

const BOOKS: { code: BookCode; chapters: number }[] = [
  { code: "mat", chapters: 28 },
  { code: "mrk", chapters: 16 },
  { code: "luk", chapters: 24 },
  { code: "jhn", chapters: 21 },
  { code: "act", chapters: 28 },
];

function parseBookCode(v: string | null): BookCode | undefined {
  if (!v) return undefined;
  return ["mat", "mrk", "luk", "jhn", "act"].includes(v)
    ? (v as BookCode)
    : undefined;
}

function buildAllItems() {
  const items: { book: BookCode; chapter: number }[] = [];
  for (const book of BOOKS) {
    for (let i = 1; i <= book.chapters; i++) {
      items.push({ book: book.code, chapter: i });
    }
  }
  return items;
}

function buildBookItems(book: BookCode) {
  const found = BOOKS.find((b) => b.code === book);
  if (!found) return [];
  const items: { book: BookCode; chapter: number }[] = [];
  for (let i = 1; i <= found.chapters; i++) {
    items.push({ book: book, chapter: i });
  }
  return items;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const searchBook = parseBookCode(searchParams.get("book"));

  const supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  const items = searchBook ? buildBookItems(searchBook) : buildAllItems();

  const { data } = await supabase
    .from("chapter_stats")
    .select("book, chapter, count");

  const completedSet = new Set(
    (data || [])
      .filter((row) => row.count > 0)
      .map((row) => `${row.book}-${row.chapter}`)
  );

  const completedChapters = items.filter((item) =>
    completedSet.has(`${item.book}-${item.chapter}`)
  );

  return NextResponse.json({
    total: items.length,
    completed: completedChapters.length,
  });
}
