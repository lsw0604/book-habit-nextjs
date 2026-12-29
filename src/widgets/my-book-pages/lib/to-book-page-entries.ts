import type { Quote } from "@/entities/quote";
import type { ReadingLogSummary } from "@/entities/reading-log";

/** 쪽 순서로 놓은 글 하나. `page`는 기록이면 시작 쪽, 인용구면 적힌 쪽이다. */
export type BookPageEntry =
  | { kind: "log"; page: number; log: ReadingLogSummary }
  | { kind: "quote"; page: number; quote: Quote };

/**
 * 책을 다시 넘기듯 앞쪽부터 놓는다. 쪽이 같으면 기록이 먼저 와서 그 대목의 머리말 노릇을
 * 한다. 기록끼리는 읽은 날, 인용구끼리는 적은 순서(`id`)를 따른다.
 */
export const toBookPageEntries = (
  logs: readonly ReadingLogSummary[],
  quotes: readonly Quote[],
): BookPageEntry[] => {
  const logEntries = [...logs]
    .sort((a, b) => a.date.getTime() - b.date.getTime() || a.id - b.id)
    .map((log): BookPageEntry => ({ kind: "log", page: log.startPage, log }));
  const quoteEntries = [...quotes]
    .sort((a, b) => a.id - b.id)
    .map((quote): BookPageEntry => ({
      kind: "quote",
      page: quote.page,
      quote,
    }));

  // `sort`는 값이 같으면 원래 순서를 지킨다. 그래서 쪽만 비교해도 위에서 정한 순서가 남는다.
  return [...logEntries, ...quoteEntries].sort((a, b) => a.page - b.page);
};
