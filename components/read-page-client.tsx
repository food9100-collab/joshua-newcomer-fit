"use client";

import { type FormEvent, useCallback, useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { BibleMode } from "@/lib/env";
import type { BookSlug } from "@/lib/books";
import type { PassageResponse, StatsResponse } from "@/types/api";

type ReadPageClientProps = {
  book: BookSlug;
  chapter: number;
  title: string;
  bibleMode: BibleMode;
  bibleLink: string;
};

type FormState = {
  groupName: string;
  orderName: string;
  personName: string;
};

const INITIAL_FORM_STATE: FormState = {
  groupName: "",
  orderName: "",
  personName: ""
};

export function ReadPageClient({ book, chapter, title, bibleMode, bibleLink }: ReadPageClientProps) {
  const [currentCount, setCurrentCount] = useState<number>(0);
  const [passage, setPassage] = useState<PassageResponse | null>(null);
  const [loadingPassage, setLoadingPassage] = useState<boolean>(bibleMode === "ADMIN_TEXT");
  const [confirmed, setConfirmed] = useState<boolean>(false);
  const [form, setForm] = useState<FormState>(INITIAL_FORM_STATE);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [startPolling, setStartPolling] = useState<boolean>(false);

  const loadCount = useCallback(async () => {
    const response = await fetch(`/api/stats?book=${book}`, { cache: "no-store" });
    if (!response.ok) {
      throw new Error("통계 정보를 불러오지 못했습니다.");
    }

    const data: StatsResponse = await response.json();
    const chapterStat = data.items.find((item) => item.chapter === chapter);
    setCurrentCount(chapterStat?.count ?? 0);
  }, [book, chapter]);

  useEffect(() => {
    void loadCount().catch((loadError) => {
      setError(loadError instanceof Error ? loadError.message : "오류가 발생했습니다.");
    });
  }, [loadCount]);

  useEffect(() => {
    if (bibleMode !== "ADMIN_TEXT") {
      return;
    }

    let mounted = true;

    async function loadPassage() {
      try {
        setLoadingPassage(true);
        const response = await fetch(`/api/passage?book=${book}&chapter=${chapter}`, { cache: "no-store" });

        if (!response.ok) {
          throw new Error("본문을 불러오지 못했습니다.");
        }

        const data: PassageResponse = await response.json();
        if (mounted) {
          setPassage(data);
        }
      } catch (loadError) {
        if (mounted) {
          setError(loadError instanceof Error ? loadError.message : "본문 조회 중 오류가 발생했습니다.");
        }
      } finally {
        if (mounted) {
          setLoadingPassage(false);
        }
      }
    }

    void loadPassage();

    return () => {
      mounted = false;
    };
  }, [bibleMode, book, chapter]);

  useEffect(() => {
    if (!startPolling) {
      return;
    }

    const timer = setInterval(() => {
      void loadCount().catch(() => {
        // Polling errors are ignored to avoid noisy UI.
      });
    }, 3000);

    return () => {
      clearInterval(timer);
    };
  }, [startPolling, loadCount]);

  const submitDisabled = useMemo(() => {
    return (
      !confirmed ||
      !form.groupName.trim() ||
      !form.orderName.trim() ||
      !form.personName.trim() ||
      submitting
    );
  }, [confirmed, form, submitting]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage(null);
    setError(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          book,
          chapter,
          groupName: form.groupName,
          orderName: form.orderName,
          personName: form.personName,
          confirmed
        })
      });

      const payload = (await response.json().catch(() => null)) as { error?: string } | null;

      if (!response.ok) {
        throw new Error(payload?.error ?? "인증 저장에 실패했습니다.");
      }

      setMessage("인증이 저장되었습니다. 감사합니다.");
      setForm(INITIAL_FORM_STATE);
      setConfirmed(false);
      setStartPolling(true);
      await loadCount();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "오류가 발생했습니다.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="space-y-5">
      <section className="rounded-2xl border border-border/70 bg-white/85 p-6 shadow-sm">
        <h1 className="text-2xl font-semibold sm:text-3xl">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">현재 인증 {currentCount}명</p>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>본문</CardTitle>
        </CardHeader>
        <CardContent>
          {bibleMode === "ADMIN_TEXT" ? (
            loadingPassage ? (
              <p className="text-sm text-muted-foreground">본문을 불러오는 중입니다...</p>
            ) : passage?.content ? (
              <article className="whitespace-pre-wrap text-[15px] leading-8 text-foreground sm:text-base">{passage.content}</article>
            ) : (
              <p className="text-sm text-muted-foreground">아직 본문이 입력되지 않았습니다.</p>
            )
          ) : (
            <Button asChild>
              <a href={bibleLink} target="_blank" rel="noreferrer">
                성경 본문 보기(새 탭)
              </a>
            </Button>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>인증</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={onSubmit}>
            <div className="flex items-start gap-2">
              <Checkbox
                id="confirm"
                checked={confirmed}
                onCheckedChange={(value) => setConfirmed(value === true)}
                className="mt-1"
              />
              <Label htmlFor="confirm" className="leading-relaxed">
                나는 이 본문을 거짓없이 다 읽었음을 고백합니다.
              </Label>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="groupName">다락방</Label>
                <Input
                  id="groupName"
                  value={form.groupName}
                  onChange={(event) => setForm((prev) => ({ ...prev, groupName: event.target.value }))}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="orderName">소속순</Label>
                <Input
                  id="orderName"
                  value={form.orderName}
                  onChange={(event) => setForm((prev) => ({ ...prev, orderName: event.target.value }))}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="personName">이름</Label>
                <Input
                  id="personName"
                  value={form.personName}
                  onChange={(event) => setForm((prev) => ({ ...prev, personName: event.target.value }))}
                  required
                />
              </div>
            </div>

            <Button type="submit" disabled={submitDisabled} className="w-full sm:w-auto">
              {submitting ? "저장 중..." : "인증 제출"}
            </Button>

            {message ? <p className="text-sm text-primary">{message}</p> : null}
            {error ? <p className="text-sm text-red-600">{error}</p> : null}
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
