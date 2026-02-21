import { notFound } from "next/navigation";

import { ReadPageClient } from "@/components/read-page-client";
import { getBibleLink, getBook, isBookSlug, isValidChapter } from "@/lib/books";
import { getBibleMode } from "@/lib/env";

type ReadPageProps = {
  params: {
    book: string;
    chapter: string;
  };
};

export default function ReadPage({ params }: ReadPageProps) {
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

  const bibleMode = getBibleMode();

  return (
    <ReadPageClient
      book={params.book}
      chapter={chapter}
      title={`${bookInfo.nameKo} ${chapter}장`}
      bibleMode={bibleMode}
      bibleLink={getBibleLink(params.book, chapter)}
    />
  );
}
