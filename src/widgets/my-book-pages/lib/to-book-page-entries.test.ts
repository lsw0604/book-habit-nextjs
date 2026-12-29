import { expect, it } from "vitest";

import type { Quote } from "@/entities/quote";
import type { ReadingLogSummary } from "@/entities/reading-log";

import { toBookPageEntries, type BookPageEntry } from "./to-book-page-entries";

const log = (id: number, startPage: number, day: number) =>
  ({ id, startPage, date: new Date(2026, 0, day) }) as ReadingLogSummary;

const quote = (id: number, page: number) => ({ id, page }) as Quote;

const ids = (entries: BookPageEntry[]) =>
  entries.map((entry) =>
    entry.kind === "log" ? `기록${entry.log.id}` : `인용${entry.quote.id}`,
  );

it("앞쪽부터 놓고, 쪽이 같으면 기록이 인용구보다 먼저다", () => {
  const entries = toBookPageEntries(
    [log(2, 42, 2), log(1, 1, 1)],
    [quote(1, 42), quote(2, 20)],
  );

  expect(ids(entries)).toEqual(["기록1", "인용2", "기록2", "인용1"]);
});

it("시작 쪽이 같은 기록은 먼저 읽은 날이 앞이고, 날도 같으면 먼저 적은 것이 앞이다", () => {
  const entries = toBookPageEntries(
    [log(9, 1, 5), log(3, 1, 9), log(4, 1, 5)],
    [],
  );

  expect(ids(entries)).toEqual(["기록4", "기록9", "기록3"]);
});

it("같은 쪽의 인용구는 먼저 적은 것이 앞이고, 받은 배열은 건드리지 않는다", () => {
  const quotes = [quote(8, 84), quote(5, 84)];

  expect(ids(toBookPageEntries([], quotes))).toEqual(["인용5", "인용8"]);
  expect(quotes.map(({ id }) => id)).toEqual([8, 5]);
});
