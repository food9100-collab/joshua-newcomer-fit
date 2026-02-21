"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BOOKS, getAllChapters, type BookSlug } from "@/lib/books";
import type { AdminReadingItem } from "@/types/api";

type AdminReadingsPanelProps = {
  initialBook: BookSlug;
  initialChapter: number;
};

export function AdminReadingsPanel({ initialBook, initialChapter }: AdminReadingsPanelProps) {
  const [book, setBook] = useState<BookSlug>(initialBook);
  const [chapter, setChapter] = useState<number>(initialChapter);
  const [rows, setRows] = useState<AdminReadingItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const chapterOptions = useMemo(() => getAllChapters(book), [book]);

  useEffect(() => {
    let mounted = true;

    async function loadReadings() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`/api/admin/readings?book=${book}&chapter=${chapter}`, { cache: "no-store" });

        if (!response.ok) {
          const payload = (await response.json().catch(() => null)) as { error?: string } | null;
          throw new Error(payload?.error ?? "기록 조회에 실패했습니다.");
        }

        const payload = (await response.json()) as { items: AdminReadingItem[] };

        if (mounted) {
          setRows(payload.items);
        }
      } catch (loadError) {
        if (mounted) {
          setError(loadError instanceof Error ? loadError.message : "오류가 발생했습니다.");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    void loadReadings();

    return () => {
      mounted = false;
    };
  }, [book, chapter]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>장별 인증 기록</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-sm">
            <span className="font-medium">책</span>
            <select
              value={book}
              onChange={(event) => {
                const nextBook = event.target.value as BookSlug;
                setBook(nextBook);
                setChapter(1);
              }}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              {BOOKS.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.nameKo}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 text-sm">
            <span className="font-medium">장</span>
            <select
              value={chapter}
              onChange={(event) => setChapter(Number(event.target.value))}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              {chapterOptions.map((item) => (
                <option key={item} value={item}>
                  {item}장
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-sm">
          <Link href={`/api/admin/export.csv?book=${book}&chapter=${chapter}`} className="text-primary underline underline-offset-4">
            현재 조건 CSV 다운로드
          </Link>
          <Link href="/api/admin/export.csv" className="text-primary underline underline-offset-4">
            전체 CSV 다운로드
          </Link>
        </div>

        {loading ? <p className="text-sm text-muted-foreground">불러오는 중...</p> : null}
        {error ? <p className="text-sm text-red-600">{error}</p> : null}

        {!loading && !error ? (
          rows.length === 0 ? (
            <p className="text-sm text-muted-foreground">기록이 없습니다.</p>
          ) : (
            <div className="overflow-x-auto rounded-md border border-border/70">
              <table className="w-full min-w-[620px] text-left text-sm">
                <thead className="bg-muted/70">
                  <tr>
                    <th className="px-3 py-2 font-medium">시간</th>
                    <th className="px-3 py-2 font-medium">다락방</th>
                    <th className="px-3 py-2 font-medium">소속순</th>
                    <th className="px-3 py-2 font-medium">이름</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id} className="border-t border-border/60">
                      <td className="px-3 py-2">{new Date(row.createdAt).toLocaleString("ko-KR")}</td>
                      <td className="px-3 py-2">{row.groupName}</td>
                      <td className="px-3 py-2">{row.orderName}</td>
                      <td className="px-3 py-2">{row.personName}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : null}
      </CardContent>
    </Card>
  );
}
