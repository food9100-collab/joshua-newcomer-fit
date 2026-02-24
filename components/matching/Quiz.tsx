"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

import type { GroupName, QuestionItem } from "@/data/questions";

interface QuizProps {
  question: QuestionItem;
  currentIndex: number;
  total: number;
  canGoBack: boolean;
  onAnswer: (group: GroupName) => void;
  onPrevious: () => void;
}

type Side = "left" | "right";

export function Quiz({ question, currentIndex, total, canGoBack, onAnswer, onPrevious }: QuizProps) {
  const [selectedSide, setSelectedSide] = useState<Side | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setSelectedSide(null);
  }, [question.id]);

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
      onAnswer(pickedGroup);
    }, 240);
  };

  return (
    <section className="mx-auto w-full max-w-[860px]">
      <div className="mb-3 flex items-center gap-2 px-1">
        <motion.span
          className="h-2.5 w-2.5 rounded-full bg-[#e7f58d]"
          initial={false}
          animate={{ scale: [1, 1.12, 1] }}
          transition={{ duration: 0.3 }}
        />
        <p className="meta-label">{currentIndex + 1}/{total}</p>
      </div>

      <AnimatePresence mode="wait">
        <motion.article
          key={question.id}
          className="paper-panel p-5"
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
        >
          <p className="meta-label mb-2">Choose One</p>
          <p className="display-serif mb-5 text-[32px] leading-[1.1] text-zinc-900 md:text-[42px]">{question.prompt}</p>

          <div className="grid grid-cols-2 gap-3 md:gap-4">
            <button
              type="button"
              className={`neutral-choice-card min-h-[210px] w-full px-3 py-3 text-center md:min-h-[240px] ${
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
              className={`neutral-choice-card min-h-[210px] w-full px-3 py-3 text-center md:min-h-[240px] ${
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

          {canGoBack ? (
            <button
              type="button"
              className="mt-4 rounded-lg px-2 py-1 text-sm text-zinc-600 underline-offset-4 transition hover:text-zinc-900 hover:underline"
              onClick={onPrevious}
              disabled={Boolean(selectedSide)}
            >
              이전 문항
            </button>
          ) : null}
        </motion.article>
      </AnimatePresence>
    </section>
  );
}
