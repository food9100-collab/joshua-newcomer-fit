"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

import { GroupIntroModal } from "@/components/matching/GroupIntroModal";
import { HeroOval } from "@/components/matching/HeroOval";
import type { GroupName } from "@/data/questions";

interface EnvelopeIntroProps {
  isOpen: boolean;
  selectedGroup: GroupName | null;
  onOpen: () => void;
  onSelectGroup: (group: GroupName) => void;
  onStartQuiz: () => void;
}

const introGroups: Array<{ group: GroupName; label: string }> = [
  { group: "Shine", label: "Shine 소개" },
  { group: "Anointing", label: "Anointing 소개" }
];

const CARD_POP_DELAY_MS = 180;

const confettiDots = [
  { id: 1, left: "17%", top: "14%", color: "#e7f58d", delay: 0 },
  { id: 2, left: "28%", top: "8%", color: "#fbd5df", delay: 0.03 },
  { id: 3, left: "72%", top: "10%", color: "#d0e3ff", delay: 0.06 },
  { id: 4, left: "84%", top: "20%", color: "#e7f58d", delay: 0.1 },
  { id: 5, left: "61%", top: "4%", color: "#fbd5df", delay: 0.14 }
];

export function EnvelopeIntro({ isOpen, selectedGroup, onOpen, onSelectGroup, onStartQuiz }: EnvelopeIntroProps) {
  const [pressedGroup, setPressedGroup] = useState<GroupName | null>(null);
  const [modalGroup, setModalGroup] = useState<GroupName | null>(null);
  const popTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (popTimerRef.current) {
        clearTimeout(popTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setPressedGroup(null);
      setModalGroup(null);
      if (popTimerRef.current) {
        clearTimeout(popTimerRef.current);
      }
    }
  }, [isOpen]);

  const handleCardSelect = (group: GroupName) => {
    if (!isOpen || pressedGroup) {
      return;
    }

    onSelectGroup(group);
    setPressedGroup(group);

    if (popTimerRef.current) {
      clearTimeout(popTimerRef.current);
    }

    popTimerRef.current = setTimeout(() => {
      setModalGroup(group);
      setPressedGroup(null);
    }, CARD_POP_DELAY_MS);
  };

  const handleCloseModal = () => {
    setModalGroup(null);
  };

  return (
    <>
      <HeroOval>
        <div className="flex h-full min-h-[560px] flex-col items-center justify-between pb-2 pt-3 text-center md:min-h-[620px] md:pb-4">
          <div className="max-w-[640px] px-2">
            <motion.span
              className="sticker-chip"
              initial={false}
              animate={{ rotate: [0, 1.5, 0, -1.5, 0] }}
              transition={{ duration: 2.6, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
            >
              Welcome to HUB ✶
            </motion.span>

            <p className="display-serif mt-4 whitespace-pre-line text-[44px] leading-[1.02] text-zinc-900 md:text-[74px]">
              생명을 전하는,
              {"\n"}
              여호수아 공동체
            </p>
            <p className="mx-auto mt-4 max-w-[560px] whitespace-pre-line text-[16px] leading-relaxed text-zinc-700 md:mt-5 md:text-[18px]">
              여호수아에 HUB 여러분을 환영하고 축복합니다.
              {"\n"}
              당신에겐 어떤 그룹이 어울릴지 궁금하시죠?
              {"\n"}
              함께 알아볼까요?
            </p>
          </div>

          <div className="relative mt-4 w-full max-w-[520px] md:mt-6 md:max-w-[600px]">
            <AnimatePresence>
              {isOpen
                ? confettiDots.map((dot) => (
                    <motion.span
                      key={dot.id}
                      className="absolute z-50 h-2.5 w-2.5 rounded-full"
                      style={{ left: dot.left, top: dot.top, backgroundColor: dot.color }}
                      initial={{ opacity: 0, scale: 0.4, y: 4 }}
                      animate={{ opacity: [0, 1, 0], scale: [0.4, 1, 0.88], y: [4, -8, -14] }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.46, delay: dot.delay, ease: "easeOut" }}
                    />
                  ))
                : null}
            </AnimatePresence>

            <div className="relative mx-auto h-[252px] w-full max-w-[348px] overflow-hidden rounded-[22px] [perspective:1400px] md:h-[282px] md:max-w-[430px]">
              <div className="absolute inset-0 rounded-[22px] border border-stone-300/65 bg-[#ddc9a9] shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]" />

              <motion.div
                className="absolute left-0 right-0 top-[56px] z-20 mx-auto w-[84%] md:top-[62px]"
                initial={false}
                animate={{
                  y: isOpen ? [20, 2, -18] : 20,
                  opacity: isOpen ? 1 : 0
                }}
                transition={{
                  duration: isOpen ? 1.35 : 0.3,
                  times: isOpen ? [0, 0.62, 1] : undefined,
                  ease: "easeOut",
                  delay: isOpen ? 0.68 : 0
                }}
              >
                <div className="grid grid-cols-2 gap-2.5">
                  {introGroups.map((item) => (
                    <button
                      key={item.group}
                      type="button"
                      onClick={() => handleCardSelect(item.group)}
                      className={`neutral-choice-card min-h-[106px] px-2 py-2.5 text-center transition duration-200 md:min-h-[116px] ${
                        pressedGroup === item.group ? "-translate-y-5 border-zinc-900" : "translate-y-0"
                      }`}
                    >
                      <p className="text-[16px] font-semibold text-zinc-800">{item.label}</p>
                      <p className="mt-1 text-[11px] text-zinc-600">터치해서 소개 확인</p>
                    </button>
                  ))}
                </div>
              </motion.div>

              <motion.div
                className="absolute inset-x-0 top-0 z-40 h-[96px] origin-top rounded-t-[22px] border border-b-0 border-stone-300/70 bg-[#e7d6ba] shadow-[inset_0_1px_0_rgba(255,255,255,0.58)] md:h-[106px]"
                initial={false}
                animate={{ rotateX: isOpen ? [0, 38, 96, 152, 166] : 0 }}
                transition={{
                  duration: 2.1,
                  ease: [0.2, 0.82, 0.18, 1],
                  times: [0, 0.25, 0.56, 0.82, 1]
                }}
                style={{ backfaceVisibility: "hidden" }}
              />

              <div className="absolute inset-x-0 bottom-0 z-30 h-[148px] rounded-b-[22px] border border-stone-300/70 bg-[#d5bc96] shadow-[inset_0_1px_0_rgba(255,255,255,0.34)] md:h-[170px]" />

              {isOpen ? (
                <motion.button
                  type="button"
                  className="craft-button absolute inset-x-0 top-[60%] z-50 mx-auto w-[176px] py-2.5"
                  onClick={onStartQuiz}
                  disabled={!selectedGroup}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                >
                  질문 시작
                </motion.button>
              ) : null}
            </div>
          </div>

          <div className="mt-3 w-full max-w-[420px] px-2">
            <AnimatePresence mode="wait">
              {!isOpen ? (
                <motion.button
                  key="open-button"
                  type="button"
                  className="craft-button mx-auto block w-full max-w-[220px]"
                  onClick={onOpen}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                >
                  봉투 열기
                </motion.button>
              ) : (
                <motion.div
                  key="opened-hint"
                  className="space-y-2"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                >
                  <p className="text-sm text-zinc-600">
                    {selectedGroup ? "소개를 확인했어요. 봉투 중앙 버튼으로 시작하세요." : "카드를 눌러 소개를 확인하세요."}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </HeroOval>

      <GroupIntroModal group={modalGroup} onClose={handleCloseModal} />
    </>
  );
}
