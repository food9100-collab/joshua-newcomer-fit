"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

type BookCode = "mat" | "mrk" | "luk" | "jhn" | "act";

const BOOK_CHAPTERS: Record<BookCode, number> = {
  mat: 28,
  mrk: 16,
  luk: 24,
  jhn: 21,
  act: 28,
};

const BOOK_ORDER: BookCode[] = ["mat", "mrk", "luk", "jhn", "act"];

function getNext(book: BookCode, chapter: number): { book: BookCode; chapter: number } | null {
  const max = BOOK_CHAPTERS[book];
  if (chapter < max) return { book, chapter: chapter + 1 };
  const idx = BOOK_ORDER.indexOf(book);
  const nextBook = BOOK_ORDER[idx + 1];
  if (!nextBook) return null;
  return { book: nextBook, chapter: 1 };
}

function getPrev(book: BookCode, chapter: number): { book: BookCode; chapter: number } | null {
  if (chapter > 1) return { book, chapter: chapter - 1 };
  const idx = BOOK_ORDER.indexOf(book);
  const prevBook = BOOK_ORDER[idx - 1];
  if (!prevBook) return null;
  return { book: prevBook, chapter: BOOK_CHAPTERS[prevBook] };
}

const LS_KEY = "relay_reader_profile_v1";

export default function CertFormClient({ book, chapter }: { book: BookCode; chapter: number }) {
  const [error, setError] = useState<string | null>(null);
  const [okMsg, setOkMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // ✅ “현재 입력된 사람 기준”으로만 이미 인증됨 표시
  const [hasReadForThisPerson, setHasReadForThisPerson] = useState(false);
  const [checking, setChecking] = useState(false);

  const [confessed, setConfessed] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [orderName, setOrderName] = useState("");
  const [personName, setPersonName] = useState("");

  const next = useMemo(() => getNext(book, chapter), [book, chapter]);
  const prev = useMemo(() => getPrev(book, chapter), [book, chapter]);

  // 1) 입력값 로컬 저장/복원 (페이지 이동해도 유지)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (typeof saved?.groupName === "string") setGroupName(saved.groupName);
      if (typeof saved?.orderName === "string") setOrderName(saved.orderName);
      if (typeof saved?.personName === "string") setPersonName(saved.personName);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify({ groupName, orderName, personName }));
    } catch {
      // ignore
    }
  }, [groupName, orderName, personName]);

  // 2) 입력/장 변경 시 “이미 인증됨인지” 확인 (현재 입력된 사람 기준)
  const reqIdRef = useRef(0);

  useEffect(() => {
    const g = groupName.trim();
    const o = orderName.trim();
    const p = personName.trim();

    // 입력이 비어있으면 false로
    if (!g || !o || !p) {
      setHasReadForThisPerson(false);
      return;
    }

    const myReqId = ++reqIdRef.current;

    const timer = setTimeout(async () => {
      try {
        setChecking(true);
        const res = await fetch("/api/has-read", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            book,
            chapter,
            group_name: g,
            order_name: o,
            person_name: p,
          }),
        });

        const data = await res.json().catch(() => ({} as any));
        if (reqIdRef.current !== myReqId) return; // 최신 요청만 반영

        setHasReadForThisPerson(Boolean(data?.has));
      } catch {
        // 조회 실패해도 기능은 계속 사용 가능해야 하므로 조용히 false 처리
        if (reqIdRef.current === myReqId) setHasReadForThisPerson(false);
      } finally {
        if (reqIdRef.current === myReqId) setChecking(false);
      }
    }, 250); // 입력 중 과도 요청 방지(디바운스)

    return () => clearTimeout(timer);
  }, [book, chapter, groupName, orderName, personName]);

  async function onSubmit() {
    setError(null);
    setOkMsg(null);

    if (!confessed) return setError("체크박스를 확인해 주세요.");
    if (!groupName.trim() || !orderName.trim() || !personName.trim())
      return setError("다락방 / 소속순 / 이름을 모두 입력해 주세요.");

    try {
      setLoading(true);

      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          book,
          chapter,
          group_name: groupName.trim(),
          order_name: orderName.trim(),
          person_name: personName.trim(),
          confessed: true,
        }),
      });

      const data = await res.json().catch(() => ({} as any));
      if (!res.ok || !data?.ok) {
        setError(data?.message || "저장에 실패했어요.");
        return;
      }

      setOkMsg("저장 완료!");
      // ✅ 저장 후에는 “현재 입력된 사람” 기준으로 이미 인증됨 true로 갱신
      setHasReadForThisPerson(true);
    } catch (e: any) {
      setError(e?.message || "네트워크 오류가 발생했어요.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mt-8 rounded-xl border bg-white/60 p-6">
      <h2 className="mb-4 text-2xl font-semibold">인증</h2>

      <label className="flex items-center gap-3 text-base">
        <input
          type="checkbox"
          checked={confessed}
          onChange={(e) => setConfessed(e.target.checked)}
          className="h-6 w-6"
        />
        <span>나는 이 본문을 거짓없이 다 읽었음을 고백합니다.</span>
      </label>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <div>
          <div className="mb-2 text-sm font-medium">다락방</div>
          <input
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            className="w-full rounded-xl border px-4 py-3"
            autoComplete="off"
          />
        </div>

        <div>
          <div className="mb-2 text-sm font-medium">소속순</div>
          <input
            value={orderName}
            onChange={(e) => setOrderName(e.target.value)}
            className="w-full rounded-xl border px-4 py-3"
            autoComplete="off"
          />
        </div>

        <div>
          <div className="mb-2 text-sm font-medium">이름</div>
          <input
            value={personName}
            onChange={(e) => setPersonName(e.target.value)}
            className="w-full rounded-xl border px-4 py-3"
            autoComplete="off"
          />
        </div>
      </div>

      {/* ✅ 상태 배지: 현재 입력된 사람 기준 */}
      <div className="mt-4 text-sm">
        {checking ? (
          <span className="text-gray-500">인증 여부 확인 중…</span>
        ) : hasReadForThisPerson ? (
          <span className="font-semibold text-green-700">이미 인증됨 (이 사람 기준)</span>
        ) : (
          <span className="text-gray-600">미인증</span>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        {/* ✅ 이미 인증됨이어도 제출 버튼은 그대로 유지 (다른 사람/재시도 가능) */}
        <button
          onClick={onSubmit}
          disabled={loading}
          className="rounded-2xl bg-teal-600 px-8 py-4 text-lg font-semibold text-white disabled:opacity-60"
        >
          {loading ? "저장 중..." : "인증 제출"}
        </button>

        {prev ? (
          <Link
            href={`/read/${prev.book}/${prev.chapter}`}
            className="rounded-2xl border px-6 py-4 text-lg font-semibold hover:bg-gray-50"
          >
            ← 이전 장
          </Link>
        ) : null}

        {next ? (
          <Link
            href={`/read/${next.book}/${next.chapter}`}
            className="rounded-2xl border px-6 py-4 text-lg font-semibold hover:bg-gray-50"
          >
            다음 장 →
          </Link>
        ) : null}

        {!next ? (
          <Link href="/" className="rounded-2xl border px-6 py-4 text-lg font-semibold hover:bg-gray-50">
            홈으로 →
          </Link>
        ) : null}
      </div>

      {error ? <div className="mt-4 text-lg font-semibold text-red-600">{error}</div> : null}
      {okMsg ? <div className="mt-4 text-lg font-semibold text-green-700">{okMsg}</div> : null}
    </section>
  );
}
