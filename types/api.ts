import type { BookSlug } from "@/lib/books";

export type ChapterStat = {
  book: BookSlug;
  chapter: number;
  count: number;
};

export type StatsResponse = {
  items: ChapterStat[];
  completedChapters: number;
  totalChapters: number;
};

export type AdminReadingItem = {
  id: string;
  book: BookSlug;
  chapter: number;
  groupName: string;
  orderName: string;
  personName: string;
  createdAt: string;
};

export type PassageResponse = {
  book: BookSlug;
  chapter: number;
  content: string | null;
  updatedAt: string | null;
};
