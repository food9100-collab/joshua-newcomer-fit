"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { BookSlug, BookItem } from "@/lib/books";
import { BOOKS } from "@/lib/books";
import type { StatsResponse } from "@/types/api";

function isBookSlug(v: string): v is BookSlug {
  return v === "mat" || v === "mrk" || v === "luk" || v === "jhn" || v === "act";
}

export default function BookClient({ slug }: { slug: string }) {
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const book: BookItem | undefined = useMemo(() => BOOKS.find((b) => b.slug === slug), [slug]);

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        setError(null);
        const res = await fetch(`/api/stats?t=${Date.now()}`, { cache: "no-store" });
        if (!res.ok) throw new Error(`통계를 불러오지 못했습니다. (HTTP ${res.status})`);
        const data: StatsResponse = await res.json();
        if (mounted) setStats(data);
      } catch (e: any) {
        if (mounted) setError(e?.message ?? "오류가 발생했습니다.");
      }
    }

    void load();
    return () => {
      mounted = false;
    };
  }, [slug]);

  if (!book || !isBookSlug(book.slug)) {
    return (
      <main className="mx-auto max-w-5xl p-6">
        <p className="text-red-600">존재하지 않는 책입니다.</p>
        <Link href="/" className="underline">홈으로</Link>
      </main>
    );
  }

  const itemsForBook = (stats?.items ?? []).filter((it) => it.book === book.slug);
  const doneCount = itemsForBook.reduce((acc, it) => acc + (it.count > 0 ? 1 : 0), 0);

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{book.nameKo}</h1>
          <p className="text-sm text-muted-foreground">{book.nameEn}</p>
          <p className="mt-2 text-sm font-medium">
            완료: {doneCount} / {book.chapters}
          </p>
        </div>

        <Link href="/" className="rounded-md border px-3 py-2 text-sm hover:bg-gray-50">
          ← 홈으로
        </Link>
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {Array.from({ length: book.chapters }, (_, i) => i + 1).map((ch) => {
          const found = itemsForBook.find((x) => x.chapter === ch);
          const count = found?.count ?? 0;
          const done = count > 0;

          return (
            <Link key={ch} href={`/read/${book.slug}/${ch}`} className="group">
              <div className="rounded-2xl border bg-white/85 p-6 shadow-sm transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:shadow-md">
                <div className="text-2xl font-semibold">{ch}장</div>
                <div className={`mt-6 text-lg font-medium ${done ? "text-green-700" : "text-gray-500"}`}>
                  {done ? `완료 (${count}명)` : "미완료"}
                </div>
              </div>
            </Link>
          );
        })}
      </section>
    </main>
  );
}