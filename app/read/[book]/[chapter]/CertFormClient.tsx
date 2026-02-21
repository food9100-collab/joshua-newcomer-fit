"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type BookCode = "mat" | "mrk" | "luk" | "jhn" | "act";

export default function CertFormClient({
  book,
  chapter,
}: {
  book: BookCode;
  chapter: number;
}) {
  const router = useRouter();

  // ✅ 초기에는 에러가 절대 뜨면 안 됨
  const [error, setError] = useState<string | null>(null);
  const [okMsg, setOkMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [confessed, setConfessed] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [orderName, setOrderName] = useState("");
  const [personName, setPersonName] = useState("");

  async function onSubmit() {
    // ✅ 제출할 때만 에러/성공 메시지 갱신
    setError(null);
    setOkMsg(null);

    if (!confessed) {
      setError("체크박스를 확인해 주세요.");
      return;
    }
    if (!groupName.trim() || !orderName.trim() || !personName.trim()) {
      setError("다락방 / 소속순 / 이름을 모두 입력해 주세요.");
      return;
    }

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

      setOkMsg("저장 완료! 홈으로 이동합니다…");

      // ✅ 홈으로 이동하면서 최신 데이터 반영
      router.push("/");
      router.refresh();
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
            placeholder=""
            autoComplete="off"
          />
        </div>

        <div>
          <div className="mb-2 text-sm font-medium">소속순</div>
          <input
            value={orderName}
            onChange={(e) => setOrderName(e.target.value)}
            className="w-full rounded-xl border px-4 py-3"
            placeholder=""
            autoComplete="off"
          />
        </div>

        <div>
          <div className="mb-2 text-sm font-medium">이름</div>
          <input
            value={personName}
            onChange={(e) => setPersonName(e.target.value)}
            className="w-full rounded-xl border px-4 py-3"
            placeholder=""
            autoComplete="off"
          />
        </div>
      </div>

      <div className="mt-6">
        <button
          onClick={onSubmit}
          disabled={loading}
          className="rounded-2xl bg-teal-600 px-8 py-4 text-lg font-semibold text-white disabled:opacity-60"
        >
          {loading ? "저장 중..." : "인증 제출"}
        </button>
      </div>

      {/* ✅ 에러는 제출 후에만 뜸 */}
      {error ? (
        <div className="mt-4 text-lg font-semibold text-red-600">{error}</div>
      ) : null}

      {okMsg ? (
        <div className="mt-4 text-lg font-semibold text-green-700">{okMsg}</div>
      ) : null}
    </section>
  );
}