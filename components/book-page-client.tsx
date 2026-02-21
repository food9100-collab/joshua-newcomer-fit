"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAllChapters, type BookDefinition, type BookSlug } from "@/lib/books";
import type { StatsResponse } from "@/types/api";

type BookPageClientProps = {
  book: BookSlug;
  bookInfo: BookDefinition;
};

export function BookPageClient({ book, bookInfo }: BookPageClientProps) {
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadStats() {
      try {
        const response = await fetch(`/api/stats?book=${book}`, { cache: "no-store" });
        if (!response.ok) {
          throw new Error("장별 상태를 불러오지 못했습니다.");
        }

        const data: StatsResponse = await response.json();
        if (mounted) {
          setStats(data);
        }
      } catch (loadError) {
        if (mounted) {
          setError(loadError instanceof Error ? loadError.message : "오류가 발생했습니다.");
        }
      }
    }

    void loadStats();
    return () => {
      mounted = false;
    };
  }, [book]);

  const chapterCountMap = useMemo(() => {
    const map = new Map<number, number>();

    for (const item of stats?.items ?? []) {
      map.set(item.chapter, item.count);
    }

    return map;
  }, [stats]);

  return (
    <main className="space-y-6">
      <section className="rounded-2xl border border-border/70 bg-white/85 p-6 shadow-sm">
        <h1 className="text-3xl font-semibold">{bookInfo.nameKo}</h1>
        <p className="mt-2 text-sm text-muted-foreground">각 장 상태를 확인하고 인증할 장을 선택하세요.</p>
      </section>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {getAllChapters(book).map((chapter) => {
          const count = chapterCountMap.get(chapter) ?? 0;
          const done = count > 0;

          return (
            <Link key={chapter} href={`/read/${book}/${chapter}`}>
              <Card className="h-full transition-shadow hover:shadow-md">
                <CardHeader>
                  <CardTitle className="text-lg">{chapter}장</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className={done ? "text-primary" : "text-muted-foreground"}>
                    {done ? `이미 누군가 읽었습니다 (${count}명)` : "미완료"}
                  </p>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </section>
    </main>
  );
}
