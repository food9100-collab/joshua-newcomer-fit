"use client";

import { AnimatePresence, motion } from "framer-motion";

import { OptionalAssetImage } from "@/components/matching/OptionalAssetImage";
import type { GroupName } from "@/data/questions";

interface GroupIntroModalProps {
  group: GroupName | null;
  onClose: () => void;
}

const descriptionMap: Record<GroupName, string> = {
  Shine: "밝은 에너지로 함께 적응하고 성장하는 그룹입니다.",
  Anointing: "전심으로 예배하고 무릎으로 기도하는 예배의 최전방, 어노인팅입니다."
};

const logoMap: Record<GroupName, string> = {
  Shine: "/assets/logo-shine.png",
  Anointing: "/assets/logo-anointing.png"
};

export function GroupIntroModal({ group, onClose }: GroupIntroModalProps) {
  return (
    <AnimatePresence>
      {group ? (
        <>
          <motion.div
            className="fixed inset-0 z-[120] bg-zinc-950/38 backdrop-blur-[1px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />

          <motion.div
            className="fixed inset-0 z-[130] grid place-items-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <motion.article
              className="paper-panel w-full max-w-[420px] p-6 text-center md:p-7"
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              onClick={(event) => event.stopPropagation()}
            >
              <OptionalAssetImage
                src={logoMap[group]}
                alt={`${group} logo`}
                containerClassName="mx-auto h-[120px] w-[120px] rounded-2xl border border-zinc-400/35 bg-zinc-100/75"
                imageClassName="object-contain p-2"
                fallbackClassName="bg-zinc-100/75 font-medium"
                fallbackLabel="LOGO"
                sizes="120px"
              />

              <h3 className="display-serif mt-4 text-[40px] leading-none text-zinc-900">{group}</h3>
              <p className="mx-auto mt-3 max-w-[310px] text-[15px] leading-relaxed text-zinc-700">{descriptionMap[group]}</p>

              <div className="mt-6 w-full">
                <button
                  type="button"
                  className="mx-auto block rounded-full border border-zinc-500/55 px-4 py-2 text-sm text-zinc-700 transition hover:border-zinc-800 hover:text-zinc-900"
                  onClick={onClose}
                >
                  닫기
                </button>
              </div>
            </motion.article>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}
