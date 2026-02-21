"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BOOKS, getAllChapters, type BookSlug } from "@/lib/books";

export function AdminNavPanel() {
  const router = useRouter();
  const [book, setBook] = useState<BookSlug>(BOOKS[0].slug);
  const [chapter, setChapter] = useState<number>(1);

  const chapterOptions = useMemo(() => getAllChapters(book), [book]);

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>관리자 메뉴</CardTitle>
        <CardDescription>책/장을 선택해 본문과 기록을 관리하세요.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-sm">
            <span className="font-medium">책</span>
            <select
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={book}
              onChange={(event) => {
                const nextBook = event.target.value as BookSlug;
                setBook(nextBook);
                setChapter(1);
              }}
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
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={chapter}
              onChange={(event) => setChapter(Number(event.target.value))}
            >
              {chapterOptions.map((item) => (
                <option key={item} value={item}>
                  {item}장
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <Button asChild>
            <Link href={`/admin/passage/${book}/${chapter}`}>본문 편집</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href={`/admin/readings?book=${book}&chapter=${chapter}`}>기록 보기</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href={`/api/admin/export.csv?book=${book}&chapter=${chapter}`}>CSV 다운로드</Link>
          </Button>
        </div>

        <Button variant="ghost" onClick={logout}>
          로그아웃
        </Button>
      </CardContent>
    </Card>
  );
}
