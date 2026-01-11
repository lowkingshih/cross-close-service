import { BookMapping, findBook } from "./book-mapping";

export interface BibleReference {
  book: BookMapping;
  chapter: number;
  verseStart: number;
  verseEnd?: number;
}

export interface BibleQueryResult {
  bookName: string;
  chapter: number;
  verse: string;
  text: string;
}

const BIBLE_PATTERN = /^(?:\/bible\s+)?([一-龥a-zA-Z]+)\s*(\d+):(\d+)(?:-(\d+))?$/;

export function parseBibleReference(input: string): BibleReference | null {
  const text = input.trim();
  const match = text.match(BIBLE_PATTERN);

  if (!match) return null;

  const [, bookName, chapter, verseStart, verseEnd] = match;
  const book = findBook(bookName);

  if (!book) return null;

  return {
    book,
    chapter: parseInt(chapter),
    verseStart: parseInt(verseStart),
    verseEnd: verseEnd ? parseInt(verseEnd) : undefined,
  };
}

export async function queryBible(
  ref: BibleReference
): Promise<BibleQueryResult | null> {
  const params = new URLSearchParams({
    chinession: ref.book.code,
    sec: ref.chapter.toString(),
    sec1: ref.verseStart.toString(),
    gb: "0",
  });

  if (ref.verseEnd) {
    params.set("sec2", ref.verseEnd.toString());
  }

  try {
    const response = await fetch(
      `https://bible.fhl.net/json/qb.php?${params}`
    );
    const data = await response.json();

    if (data.status !== "success" || !data.record?.length) {
      return null;
    }

    const verses = data.record
      .map((r: { sec: number; bible_text: string }) => r.bible_text)
      .join("\n");

    const verseRange = ref.verseEnd
      ? `${ref.verseStart}-${ref.verseEnd}`
      : ref.verseStart.toString();

    return {
      bookName: ref.book.fullName,
      chapter: ref.chapter,
      verse: verseRange,
      text: verses,
    };
  } catch (error) {
    console.error("Bible API error:", error);
    return null;
  }
}
