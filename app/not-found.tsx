import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <h1 className="text-3xl font-semibold">페이지를 찾을 수 없습니다.</h1>
      <p className="text-muted-foreground">주소를 확인해 주세요.</p>
      <Button asChild>
        <Link href="/">홈으로 이동</Link>
      </Button>
    </main>
  );
}
