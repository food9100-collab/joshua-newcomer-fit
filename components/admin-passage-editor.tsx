"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { BOOKS, type BookSlug } from "@/lib/books";
import type { PassageResponse } from "@/types/api";

type AdminPassageEditorProps = {
  book: BookSlug;
  chapter: number;
};

type AdjacentDirection = "prev" | "next";

function getAdjacentTarget(
  book: BookSlug,
  chapter: number,
  direction: AdjacentDirection
): { book: BookSlug; chapter: number } | null {
  const currentIndex = BOOKS.findIndex((item) => item.slug === book);
  if (currentIndex < 0) {
    return null;
  }

  const currentBook = BOOKS[currentIndex];

  if (direction === "next") {
    if (chapter < currentBook.chapters) {
      return { book, chapter: chapter + 1 };
    }

    if (currentIndex < BOOKS.length - 1) {
      return { book: BOOKS[currentIndex + 1].slug, chapter: 1 };
    }

    return null;
  }

  if (chapter > 1) {
    return { book, chapter: chapter - 1 };
  }

  if (currentIndex > 0) {
    const previousBook = BOOKS[currentIndex - 1];
    return { book: previousBook.slug, chapter: previousBook.chapters };
  }

  return null;
}

export function AdminPassageEditor({ book, chapter }: AdminPassageEditorProps) {
  const router = useRouter();
  const [content, setContent] = useState("");
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const previousTarget = useMemo(() => getAdjacentTarget(book, chapter, "prev"), [book, chapter]);
  const nextTarget = useMemo(() => getAdjacentTarget(book, chapter, "next"), [book, chapter]);

  useEffect(() => {
    let mounted = true;

    async function loadPassage() {
      try {
        const response = await fetch(`/api/admin/passage?book=${book}&chapter=${chapter}`, { cache: "no-store" });

        if (!response.ok) {
          throw new Error("본문 정보를 불러오지 못했습니다.");
        }

        const data: PassageResponse = await response.json();
        if (mounted) {
          setContent(data.content ?? "");
          setUpdatedAt(data.updatedAt);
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

    void loadPassage();

    return () => {
      mounted = false;
    };
  }, [book, chapter]);

  async function savePassage() {
    setSaving(true);
    setMessage(null);
    setError(null);

    try {
      const response = await fetch("/api/admin/passage", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ book, chapter, content })
      });

      const payload = (await response.json().catch(() => null)) as
        | (PassageResponse & { error?: string })
        | { error?: string }
        | null;

      if (!response.ok) {
        throw new Error(payload && "error" in payload ? payload.error ?? "저장 실패" : "저장 실패");
      }

      if (payload && "updatedAt" in payload) {
        setUpdatedAt(payload.updatedAt);
      }

      if (!nextTarget) {
        setMessage("본문이 저장되었습니다. 마지막 장입니다.");
        return;
      }

      router.push(`/admin/passage/${nextTarget.book}/${nextTarget.chapter}`);
      router.refresh();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "오류가 발생했습니다.");
    } finally {
      setSaving(false);
    }
  }

  function goPreviousChapter() {
    if (!previousTarget || saving) {
      return;
    }

    router.push(`/admin/passage/${previousTarget.book}/${previousTarget.chapter}`);
    router.refresh();
  }

  return (
    <section className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>본문 편집</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {loading ? (
            <p className="text-sm text-muted-foreground">불러오는 중...</p>
          ) : (
            <>
              <Textarea
                value={content}
                onChange={(event) => setContent(event.target.value)}
                placeholder="본문을 입력하세요. 줄바꿈이 그대로 표시됩니다."
                className="min-h-[320px]"
              />
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-muted-foreground">
                  마지막 수정: {updatedAt ? new Date(updatedAt).toLocaleString("ko-KR") : "기록 없음"}
                </p>
                <div className="flex items-center gap-2">
                  <Button variant="outline" onClick={goPreviousChapter} disabled={saving || !previousTarget}>
                    이전 장
                  </Button>
                  <Button onClick={savePassage} disabled={saving}>
                    {saving ? "저장 중..." : "저장 후 다음 장"}
                  </Button>
                </div>
              </div>
            </>
          )}

          {message ? <p className="text-sm text-primary">{message}</p> : null}
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>미리보기</CardTitle>
        </CardHeader>
        <CardContent>
          {content.trim() ? (
            <article className="whitespace-pre-wrap text-[15px] leading-8 sm:text-base">{content}</article>
          ) : (
            <p className="text-sm text-muted-foreground">입력된 본문이 없습니다.</p>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
