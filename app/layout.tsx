import type { Metadata } from "next";
import { Lora, Noto_Sans_KR } from "next/font/google";
import type { ReactNode } from "react";

import "@/app/globals.css";

const notoSansKr = Noto_Sans_KR({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "700"]
});

const lora = Lora({
  subsets: ["latin"],
  variable: "--font-serif",
  weight: ["500", "600", "700"]
});

export const metadata: Metadata = {
  title: "릴레이 성경통독",
  description: "복음서와 사도행전 릴레이 성경통독 웹앱"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body className={`${notoSansKr.variable} ${lora.variable}`}>
        <div className="mx-auto min-h-screen w-full max-w-5xl px-4 pb-16 pt-8 sm:px-6 md:pt-10">{children}</div>
      </body>
    </html>
  );
}
