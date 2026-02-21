import Link from "next/link";
import { notFound } from "next/navigation";

import { AdminPassageEditor } from "@/components/admin-passage-editor";
import { Button } from "@/components/ui/button";
import { getBook, isBookSlug, isValidChapter } from "@/lib/books";
import { requireAdminPage } from "@/lib/admin-page";

type AdminPassagePageProps = {
  params: {
    book: string;
    chapter: string;
  };
};

export default function AdminPassagePage({ params }: AdminPassagePageProps) {
  requireAdminPage();

  if (!isBookSlug(params.book)) {
    notFound();
  }

  const chapter = Number.parseInt(params.chapter, 10);
  if (!Number.isInteger(chapter) || !isValidChapter(params.book, chapter)) {
    notFound();
  }

  const bookInfo = getBook(params.book);
  if (!bookInfo) {
    notFound();
  }

  return (
    <main className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">
          본문 편집: {bookInfo.nameKo} {chapter}장
        </h1>
        <Button asChild variant="outline">
          <Link href="/admin">관리자 홈</Link>
        </Button>
      </div>

      <AdminPassageEditor book={params.book} chapter={chapter} />
    </main>
  );
}
