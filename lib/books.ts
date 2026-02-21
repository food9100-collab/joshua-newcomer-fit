export type BookDefinition = {
  slug: "mat" | "mrk" | "luk" | "jhn" | "act";
  nameKo: string;
  nameEn: string;
  chapters: number;
  bibleCode: string;
};

export const BOOKS: readonly BookDefinition[] = [
  { slug: "mat", nameKo: "마태복음", nameEn: "Matthew", chapters: 28, bibleCode: "MAT" },
  { slug: "mrk", nameKo: "마가복음", nameEn: "Mark", chapters: 16, bibleCode: "MRK" },
  { slug: "luk", nameKo: "누가복음", nameEn: "Luke", chapters: 24, bibleCode: "LUK" },
  { slug: "jhn", nameKo: "요한복음", nameEn: "John", chapters: 21, bibleCode: "JHN" },
  { slug: "act", nameKo: "사도행전", nameEn: "Acts", chapters: 28, bibleCode: "ACT" }
] as const;

export type BookSlug = (typeof BOOKS)[number]["slug"];

export const TOTAL_CHAPTERS = BOOKS.reduce((sum, book) => sum + book.chapters, 0);

export const BOOKS_BY_SLUG: Record<BookSlug, BookDefinition> = BOOKS.reduce(
  (acc, book) => {
    acc[book.slug] = book;
    return acc;
  },
  {} as Record<BookSlug, BookDefinition>
);

export function isBookSlug(value: string): value is BookSlug {
  return value in BOOKS_BY_SLUG;
}

export function getBook(slug: string): BookDefinition | undefined {
  return isBookSlug(slug) ? BOOKS_BY_SLUG[slug] : undefined;
}

export function isValidChapter(book: BookSlug, chapter: number): boolean {
  return Number.isInteger(chapter) && chapter >= 1 && chapter <= BOOKS_BY_SLUG[book].chapters;
}

export function getAllChapters(book: BookSlug): number[] {
  return Array.from({ length: BOOKS_BY_SLUG[book].chapters }, (_, idx) => idx + 1);
}

export function getBibleLink(book: BookSlug, chapter: number): string {
  if (!isValidChapter(book, chapter)) {
    throw new Error("Invalid chapter");
  }

  const code = BOOKS_BY_SLUG[book].bibleCode;
  return `https://www.bible.com/bible/88/${code}.${chapter}.KRV`;
}
