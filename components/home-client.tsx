"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BOOKS, TOTAL_CHAPTERS } from "@/lib/books";
import type { StatsResponse } from "@/types/api";

export function HomeClient() {
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadStats() {
      try {
        setError(null);

        // ✅ 캐시 완전 차단(쿼리스트링 + no-store)
        const response = await fetch(`/api/stats?t=${Date.now()}`, { cache: "no-store" });

        if (!response.ok) {
          throw new Error(`통계 정보를 불러오지 못했습니다. (HTTP ${response.status})`);
        }

        const data: StatsResponse = await response.json();
        if (mounted) {
          setStats(data);
        }
      } catch (loadError) {
        if (mounted) {
          setError(loadError instanceof Error ? loadError.message : "오류가 발생했습니다.");
          setStats(null);
        }
      }
    }

    void loadStats();

    return () => {
      mounted = false;
    };
  }, []);

  const completed = stats?.completedChapters ?? 0;
  const total = stats?.totalChapters ?? TOTAL_CHAPTERS;
  const progressPercent = total > 0 ? Math.round((completed / total) * 100) : 0;

  const completedByBook = useMemo(() => {
    const table = new Map<string, number>();

    for (const item of stats?.items ?? []) {
      if (item.count > 0) {
        table.set(item.book, (table.get(item.book) ?? 0) + 1);
      }
    }

    return table;
  }, [stats]);

  return (
    <main className="space-y-6">
      <section className="animate-fade-in-up rounded-2xl border border-border/70 bg-white/85 p-6 shadow-sm">
        <p className="text-sm font-medium text-primary">Relay Bible Reading</p>
        <h1 className="mt-2 text-3xl font-bold text-balance sm:text-4xl">릴레이 성경통독</h1>
        <p className="mt-3 text-sm text-muted-foreground sm:text-base">
          마태·마가·누가·요한·사도행전 총 117장을 함께 완주합니다.
        </p>

        <div className="mt-6 space-y-2">
          <div className="flex items-center justify-between text-sm font-medium">
            <span>전체 진행률</span>
            <span>
              {completed}/{total} ({progressPercent}%)
            </span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-primary transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}

        {/* ✅ 디버그: stats 원문 표시 (오늘 밤만 보고 내일 지워도 됨) */}
        {stats ? (
          <pre className="mt-3 max-h-64 overflow-auto rounded-md bg-gray-50 p-3 text-xs">
            {JSON.stringify(stats, null, 2)}
          </pre>
        ) : null}
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {BOOKS.map((book) => (
          <Link key={book.slug} href={`/book/${book.slug}`} className="group">
            <Card className="h-full transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:shadow-md">
              <CardHeader>
                <CardTitle>{book.nameKo}</CardTitle>
                <CardDescription>{book.nameEn}</CardDescription>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                <p>
                  완료 장수: {completedByBook.get(book.slug) ?? 0} / {book.chapters}
                </p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </section>
    </main>
  );
}