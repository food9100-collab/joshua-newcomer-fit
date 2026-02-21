import { type BookSlug, getBook, isBookSlug, isValidChapter } from "@/lib/books";

const NAME_MAX_LENGTH = 40;
const PASSAGE_MAX_LENGTH = 200000;

function toInt(value: unknown): number | null {
  if (typeof value === "number" && Number.isInteger(value)) {
    return value;
  }

  if (typeof value === "string" && value.trim()) {
    const parsed = Number.parseInt(value.trim(), 10);
    if (Number.isInteger(parsed)) {
      return parsed;
    }
  }

  return null;
}

function toRequiredName(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  if (!trimmed || trimmed.length > NAME_MAX_LENGTH) {
    return null;
  }

  return trimmed;
}

export function parseBookAndChapter(
  bookValue: unknown,
  chapterValue: unknown
): { ok: true; book: BookSlug; chapter: number } | { ok: false; error: string } {
  if (typeof bookValue !== "string" || !isBookSlug(bookValue)) {
    return { ok: false, error: "유효하지 않은 book 값입니다." };
  }

  const chapter = toInt(chapterValue);
  if (chapter === null || !isValidChapter(bookValue, chapter)) {
    return { ok: false, error: "유효하지 않은 chapter 값입니다." };
  }

  return { ok: true, book: bookValue, chapter };
}

export function parseQueryBookAndChapter(
  bookValue: string | null,
  chapterValue: string | null
): { ok: true; book: BookSlug; chapter: number } | { ok: false; error: string } {
  if (!bookValue || !isBookSlug(bookValue)) {
    return { ok: false, error: "유효하지 않은 book 쿼리입니다." };
  }

  const chapter = toInt(chapterValue);
  if (chapter === null || !isValidChapter(bookValue, chapter)) {
    return { ok: false, error: "유효하지 않은 chapter 쿼리입니다." };
  }

  return { ok: true, book: bookValue, chapter };
}

export function validateReadingPayload(payload: unknown):
  | {
      ok: true;
      data: {
        book: BookSlug;
        chapter: number;
        groupName: string;
        orderName: string;
        personName: string;
      };
    }
  | { ok: false; error: string } {
  if (!payload || typeof payload !== "object") {
    return { ok: false, error: "요청 본문이 올바르지 않습니다." };
  }

  const input = payload as Record<string, unknown>;
  const parsedBook = parseBookAndChapter(input.book, input.chapter);
  if (!parsedBook.ok) {
    return parsedBook;
  }

  if (input.confirmed !== true) {
    return {
      ok: false,
      error: "체크박스 동의가 필요합니다."
    };
  }

  const groupName = toRequiredName(input.groupName);
  const orderName = toRequiredName(input.orderName);
  const personName = toRequiredName(input.personName);

  if (!groupName || !orderName || !personName) {
    return {
      ok: false,
      error: `다락방/소속순/이름은 필수이며 ${NAME_MAX_LENGTH}자 이하여야 합니다.`
    };
  }

  return {
    ok: true,
    data: {
      book: parsedBook.book,
      chapter: parsedBook.chapter,
      groupName,
      orderName,
      personName
    }
  };
}

export function validatePassagePayload(payload: unknown):
  | { ok: true; data: { book: BookSlug; chapter: number; content: string } }
  | { ok: false; error: string } {
  if (!payload || typeof payload !== "object") {
    return { ok: false, error: "요청 본문이 올바르지 않습니다." };
  }

  const input = payload as Record<string, unknown>;
  const parsedBook = parseBookAndChapter(input.book, input.chapter);
  if (!parsedBook.ok) {
    return parsedBook;
  }

  if (typeof input.content !== "string") {
    return { ok: false, error: "본문(content)은 문자열이어야 합니다." };
  }

  const content = input.content.trim();
  if (!content) {
    return { ok: false, error: "본문(content)을 입력해 주세요." };
  }

  if (content.length > PASSAGE_MAX_LENGTH) {
    return { ok: false, error: "본문이 너무 깁니다." };
  }

  return {
    ok: true,
    data: {
      book: parsedBook.book,
      chapter: parsedBook.chapter,
      content
    }
  };
}

export function isValidBookAndChapterParams(book: string, chapter: string): boolean {
  if (!isBookSlug(book)) {
    return false;
  }

  const parsedChapter = Number.parseInt(chapter, 10);
  return Number.isInteger(parsedChapter) && isValidChapter(book, parsedChapter);
}

export function formatBookChapter(book: BookSlug, chapter: number): string {
  const targetBook = getBook(book);
  return `${targetBook?.nameKo ?? book} ${chapter}장`;
}
