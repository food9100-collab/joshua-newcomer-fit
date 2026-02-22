"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import { BOOKS, type BookDefinition, type BookSlug } from "@/lib/books";
import type { StatsResponse } from "@/types/api";

function isBookSlug(v: string): v is BookSlug {
  return v === "mat" || v === "mrk" || v === "luk" || v === "jhn" || v === "act";
}

export default function BookClient({ slug }: { slug: string }) {
  const pathname = usePathname();
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const book: BookDefinition | undefined = useMemo(
    () => (isBookSlug(slug) ? BOOKS.find((b) => b.slug === slug) : undefined),
    [slug]
  );

  const loadStats = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch(`/api/stats?t=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) {
        const payload = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error ?? `통계를 불러오지 못했습니다. (HTTP ${res.status})`);
      }
      const data: StatsResponse = await res.json();
      setStats(data);
    } catch (e: any) {
      setError(e?.message ?? "오류가 발생했습니다.");
      setStats(null);
    }
  }, []);

  useEffect(() => {
    if (pathname === `/book/${slug}`) {
      void loadStats();
    }
  }, [pathname, slug, loadStats]);

  useEffect(() => {
    const onFocus = () => void loadStats();
    const onPageShow = () => void loadStats();
    const onStorage = (event: StorageEvent) => {
      if (event.key === "relay_stats_refresh_at") {
        void loadStats();
      }
    };

    const onVisible = () => {
      if (document.visibilityState === "visible") {
        void loadStats();
      }
    };

    window.addEventListener("focus", onFocus);
    window.addEventListener("pageshow", onPageShow);
    window.addEventListener("storage", onStorage);
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("pageshow", onPageShow);
      window.removeEventListener("storage", onStorage);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [loadStats]);

  if (!book || !isBookSlug(book.slug)) {
    return (
      <main className="mx-auto max-w-5xl p-6">
        <p className="text-red-600">존재하지 않는 책입니다.</p>
        <Link href="/" className="underline">
          홈으로
        </Link>
      </main>
    );
  }

  const itemsForBook = useMemo(() => {
    return (stats?.items ?? []).filter((it) => it.book === book.slug);
  }, [stats, book.slug]);

  const doneCount = useMemo(() => {
    return itemsForBook.reduce((acc, it) => acc + (it.count > 0 ? 1 : 0), 0);
  }, [itemsForBook]);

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
