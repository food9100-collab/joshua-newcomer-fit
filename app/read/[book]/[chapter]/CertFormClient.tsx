"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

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

const LS_KEY = "relay_reader_profile_v1"; // 로컬 저장 키

export default function CertFormClient({ book, chapter }: { book: BookCode; chapter: number }) {
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState(false); // ✅ 저장 성공 여부(버튼 표시용)
  const [loading, setLoading] = useState(false);

  const [confessed, setConfessed] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [orderName, setOrderName] = useState("");
  const [personName, setPersonName] = useState("");

  const next = useMemo(() => getNext(book, chapter), [book, chapter]);

  // ✅ 페이지 들어올 때 로컬 저장된 프로필(다락방/소속순/이름) 자동 채움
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

  // ✅ 입력값 바뀌면 로컬에 저장
  useEffect(() => {
    try {
      localStorage.setItem(
        LS_KEY,
        JSON.stringify({
          groupName,
          orderName,
          personName,
        })
      );
    } catch {
      // ignore
    }
  }, [groupName, orderName, personName]);

  async function onSubmit() {
    setError(null);
    setOk(false);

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

      setOk(true); // ✅ 저장 성공 → 다음장 버튼 유지(페이지 안 떠나면)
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

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          onClick={onSubmit}
          disabled={loading}
          className="rounded-2xl bg-teal-600 px-8 py-4 text-lg font-semibold text-white disabled:opacity-60"
        >
          {loading ? "저장 중..." : "인증 제출"}
        </button>

        {/* ✅ 저장 성공 후 버튼 */}
        {ok && next ? (
          <Link
            href={`/read/${next.book}/${next.chapter}`}
            className="rounded-2xl border px-6 py-4 text-lg font-semibold hover:bg-gray-50"
          >
            다음 장 →
          </Link>
        ) : null}

        {ok && !next ? (
          <Link href="/" className="rounded-2xl border px-6 py-4 text-lg font-semibold hover:bg-gray-50">
            홈으로 →
          </Link>
        ) : null}
      </div>

      {error ? <div className="mt-4 text-lg font-semibold text-red-600">{error}</div> : null}
      {ok ? <div className="mt-4 text-lg font-semibold text-green-700">저장 완료!</div> : null}
    </section>
  );
}