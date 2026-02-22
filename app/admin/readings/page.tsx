import Link from "next/link";

import { AdminReadingsPanel } from "@/components/admin-readings-panel";
import { Button } from "@/components/ui/button";
import { isBookSlug, isValidChapter, type BookSlug } from "@/lib/books";
import { requireAdminPage } from "@/lib/admin-page";

type AdminReadingsPageProps = {
  searchParams: Record<string, string | string[] | undefined>;
};

export default function AdminReadingsPage({ searchParams }: AdminReadingsPageProps) {
  requireAdminPage();

  const rawBook = Array.isArray(searchParams.book) ? searchParams.book[0] : searchParams.book;
  const rawChapter = Array.isArray(searchParams.chapter) ? searchParams.chapter[0] : searchParams.chapter;

  const book: BookSlug | "all" = rawBook && isBookSlug(rawBook) ? rawBook : "all";
  const chapterNumber = rawChapter ? Number.parseInt(rawChapter, 10) : NaN;
  const chapter: number | "all" =
    book !== "all" && Number.isInteger(chapterNumber) && isValidChapter(book, chapterNumber) ? chapterNumber : "all";

  return (
    <main className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">인증 기록 조회</h1>
        <Button asChild variant="outline">
          <Link href="/admin">관리자 홈</Link>
        </Button>
      </div>
      <AdminReadingsPanel initialBook={book} initialChapter={chapter} />
    </main>
  );
}
