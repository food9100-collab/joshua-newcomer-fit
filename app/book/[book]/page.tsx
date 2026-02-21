import { notFound } from "next/navigation";

import { BookPageClient } from "@/components/book-page-client";
import { getBook, isBookSlug } from "@/lib/books";

type BookPageProps = {
  params: {
    book: string;
  };
};

export default function BookPage({ params }: BookPageProps) {
  if (!isBookSlug(params.book)) {
    notFound();
  }

  const bookInfo = getBook(params.book);
  if (!bookInfo) {
    notFound();
  }

  return <BookPageClient book={params.book} bookInfo={bookInfo} />;
}
