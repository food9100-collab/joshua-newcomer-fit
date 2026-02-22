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
  const [resetting, setResetting] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);
  const [resetError, setResetError] = useState<string | null>(null);

  const chapterOptions = useMemo(() => getAllChapters(book), [book]);

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  async function resetReadings() {
    const ok = window.confirm(
      "정말로 모든 인증 기록(readings)을 초기화할까요?\n이 작업은 되돌릴 수 없습니다."
    );
    if (!ok) {
      return;
    }

    setResetting(true);
    setResetMessage(null);
    setResetError(null);

    try {
      const response = await fetch("/api/admin/reset-readings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ confirm: true })
      });

      const payload = (await response.json().catch(() => null)) as { error?: string } | null;

      if (!response.ok) {
        throw new Error(payload?.error ?? "초기화에 실패했습니다.");
      }

      try {
        window.localStorage.setItem("relay_stats_refresh_at", String(Date.now()));
      } catch {
      }

      const deletedCount =
        payload && typeof payload === "object" && "deleted" in payload && typeof payload.deleted === "number"
          ? payload.deleted
          : null;

      setResetMessage(
        deletedCount === null
          ? "모든 인증 기록이 초기화되었습니다."
          : `모든 인증 기록이 초기화되었습니다. (삭제 ${deletedCount}건)`
      );
    } catch (resetRouteError) {
      setResetError(resetRouteError instanceof Error ? resetRouteError.message : "오류가 발생했습니다.");
    } finally {
      setResetting(false);
    }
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

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Button variant="destructive" onClick={resetReadings} disabled={resetting}>
            {resetting ? "초기화 중..." : "인증 기록 초기화"}
          </Button>
          <Button variant="ghost" onClick={logout}>
            로그아웃
          </Button>
        </div>

        {resetMessage ? <p className="text-sm text-primary">{resetMessage}</p> : null}
        {resetError ? <p className="text-sm text-red-600">{resetError}</p> : null}
      </CardContent>
    </Card>
  );
}
