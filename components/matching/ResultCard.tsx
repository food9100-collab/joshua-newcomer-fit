"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";

import { OptionalAssetImage } from "@/components/matching/OptionalAssetImage";
import type { GroupName } from "@/data/questions";

interface ResultCardProps {
  result: GroupName;
  shineScore: number;
  anointScore: number;
  usedTieBreaker: boolean;
}

const resultCopy: Record<GroupName, string> = {
  Shine: `당신에게 어울리는 그룹: Shine
밝고 에너지 넘치는 청년들이 말씀으로 양육되어
믿음안에서 함께 성장해가며,
세상으로 나아가 하나님 나라의 빛을 발하는
청년 리더십으로 세워지는 [양육그룹] 입니다.`,
  Anointing: `당신에게 어울리는 그룹: Anointing
전심으로 예배하고 무릎으로 기도하는,
예배의 최전방 어노인팅입니다.
우리는 예배로 공동체를 세웁니다.`
};

export function ResultCard({ result, shineScore, anointScore, usedTieBreaker }: ResultCardProps) {
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const badgeClass =
    result === "Shine"
      ? "border-[#c9dc63] bg-[#e8f595] text-zinc-900"
      : "border-[#f0a2b9] bg-[#ffd8e3] text-zinc-900";

  return (
    <section className="mx-auto w-full max-w-[860px]">
      <motion.article
        className="paper-panel p-6 text-center md:p-8"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        <p className="meta-label">Final Result</p>
        <span className={`sticker-chip mt-2 inline-flex border ${badgeClass}`}>{result}</span>
        <p className="mx-auto mt-3 max-w-[620px] whitespace-pre-line text-[15px] leading-relaxed text-zinc-800 md:text-[16px]">
          {resultCopy[result]}
        </p>
        <p className="mt-4 text-sm text-zinc-600">
          최종 점수: Shine {shineScore} · Anointing {anointScore}
          {usedTieBreaker ? " (타이브레이커 반영)" : ""}
        </p>

        <div className="mt-5 md:mx-auto md:max-w-[340px]">
          <button type="button" className="craft-button mx-auto block w-full" onClick={() => setIsContactModalOpen(true)}>
            리더에게 문의하기(카톡/QR)
          </button>
        </div>
      </motion.article>

      <AnimatePresence>
        {isContactModalOpen ? (
          <>
            <motion.div
              className="fixed inset-0 z-[120] bg-zinc-950/42 backdrop-blur-[1px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsContactModalOpen(false)}
            />

            <motion.div
              className="fixed inset-0 z-[130] grid place-items-center p-3 sm:p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <motion.article
                className="paper-panel max-h-[88dvh] w-full max-w-[720px] overflow-y-auto p-5 text-center sm:p-6"
                initial={{ opacity: 0, scale: 0.96, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, y: 8 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                onClick={(event) => event.stopPropagation()}
              >
                <h3 className="display-serif text-[34px] leading-none text-zinc-900 sm:text-[38px]">리더에게 문의하기</h3>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <OptionalAssetImage
                    src="/assets/contact-1.png"
                    alt="길한솔 연락처"
                    containerClassName="aspect-[3/4] w-full rounded-2xl border border-zinc-400/35 bg-[#efe2c6]"
                    imageClassName="object-contain"
                    fallbackClassName="bg-[#efe2c6] font-medium tracking-[0.08em]"
                    fallbackLabel="CONTACT 1"
                    sizes="(max-width: 768px) 44vw, 320px"
                  />
                  <OptionalAssetImage
                    src="/assets/contact-2.png"
                    alt="최강호 연락처"
                    containerClassName="aspect-[3/4] w-full rounded-2xl border border-zinc-400/35 bg-[#efe2c6]"
                    imageClassName="object-contain"
                    fallbackClassName="bg-[#efe2c6] font-medium tracking-[0.08em]"
                    fallbackLabel="CONTACT 2"
                    sizes="(max-width: 768px) 44vw, 320px"
                  />
                </div>

                <button
                  type="button"
                  className="mt-4 rounded-full border border-zinc-500/55 px-4 py-2 text-sm text-zinc-700 transition hover:border-zinc-800 hover:text-zinc-900"
                  onClick={() => setIsContactModalOpen(false)}
                >
                  닫기
                </button>
              </motion.article>
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
