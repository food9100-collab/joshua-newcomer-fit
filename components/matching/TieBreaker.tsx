"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

import type { GroupName, QuestionItem } from "@/data/questions";

interface TieBreakerProps {
  question: QuestionItem;
  onResolve: (group: GroupName) => void;
}

type Side = "left" | "right";

export function TieBreaker({ question, onResolve }: TieBreakerProps) {
  const [selectedSide, setSelectedSide] = useState<Side | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handlePick = (side: Side) => {
    if (selectedSide) {
      return;
    }

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    setSelectedSide(side);
    const pickedGroup = side === "left" ? question.left.group : question.right.group;

    timerRef.current = setTimeout(() => {
      onResolve(pickedGroup);
    }, 240);
  };

  return (
    <section className="mx-auto w-full max-w-[860px]">
      <motion.article
        className="paper-panel p-5"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
      >
        <p className="meta-label">둘 다 어울림</p>
        <p className="mt-1 text-zinc-700">근소한 차이입니다. 마지막 한 문항으로 최종 확정할게요.</p>

        <p className="display-serif mt-4 text-[30px] leading-[1.1] text-zinc-900 md:text-[40px]">{question.prompt}</p>

        <div className="mt-4 grid grid-cols-2 gap-3 md:gap-4">
          <button
            type="button"
            className={`neutral-choice-card min-h-[182px] w-full px-3 py-3 text-center md:min-h-[220px] ${
              selectedSide === "left" ? "border-zinc-900 shadow-[0_14px_24px_rgba(20,20,24,0.16)]" : ""
            }`}
            onClick={() => handlePick("left")}
            disabled={Boolean(selectedSide)}
          >
            <div className="choice-graphic" aria-hidden>
              <span className="choice-graphic-tape" />
              <div className="choice-graphic-frame">
                <div className="choice-graphic-blob" />
                <span className="choice-graphic-spark">✶</span>
                <div className="choice-graphic-smile" />
              </div>
            </div>
            <p className="text-[14px] leading-snug text-zinc-700 md:text-[15px]">{question.left.text}</p>
          </button>

          <button
            type="button"
            className={`neutral-choice-card min-h-[182px] w-full px-3 py-3 text-center md:min-h-[220px] ${
              selectedSide === "right" ? "border-zinc-900 shadow-[0_14px_24px_rgba(20,20,24,0.16)]" : ""
            }`}
            onClick={() => handlePick("right")}
            disabled={Boolean(selectedSide)}
          >
            <div className="choice-graphic" aria-hidden>
              <span className="choice-graphic-tape" />
              <div className="choice-graphic-frame">
                <div className="choice-graphic-blob" />
                <span className="choice-graphic-spark">✶</span>
                <div className="choice-graphic-smile" />
              </div>
            </div>
            <p className="text-[14px] leading-snug text-zinc-700 md:text-[15px]">{question.right.text}</p>
          </button>
        </div>
      </motion.article>
    </section>
  );
}
