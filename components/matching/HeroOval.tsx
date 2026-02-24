"use client";

import type { ReactNode } from "react";

interface HeroOvalProps {
  children: ReactNode;
}

export function HeroOval({ children }: HeroOvalProps) {
  return (
    <section className="mx-auto w-full max-w-[1080px]">
      <div className="hero-oval relative min-h-[620px] px-4 py-5 md:min-h-[680px] md:px-9 md:py-8">{children}</div>
    </section>
  );
}
