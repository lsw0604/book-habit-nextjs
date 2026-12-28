import { describe, expect, it } from "vitest";

import type { MyBookDetailDTO, MyBookListItemDTO } from "../api";
import { MY_BOOK_STATUS } from "../model";
import {
  toMyBookDetailViewModel,
  toMyBookSummaryViewModel,
} from "./my-book.mapper";

const TIMESTAMP = "2026-01-03T00:00:00.000Z";

const listItem = (
  totalPage: number | null,
  bookTotalPage: number | null,
): MyBookListItemDTO => ({
  id: 7,
  status: MY_BOOK_STATUS.CURRENTLY_READING,
  rating: 0,
  currentPage: 100,
  totalPage,
  readCount: 0,
  book: {
    title: "미움받을 용기",
    thumbnail: null,
    totalPage: bookTotalPage,
    isbn: "9788996991342",
  },
});

const detail = (
  totalPage: number | null,
  bookTotalPage: number | null,
): MyBookDetailDTO => ({
  id: 7,
  status: MY_BOOK_STATUS.CURRENTLY_READING,
  rating: 0,
  currentPage: 100,
  totalPage,
  readCount: 0,
  startedAt: null,
  finishedAt: null,
  lastReadAt: null,
  createdAt: TIMESTAMP,
  updatedAt: TIMESTAMP,
  book: {
    title: "미움받을 용기",
    subTitle: null,
    isbn: "9788996991342",
    authors: [],
    translators: [],
    publisher: null,
    thumbnail: null,
    coverImage: null,
    url: null,
    pubDate: null,
    totalPage: bookTotalPage,
  },
  _count: { readingLog: 1 },
});

const CASES = [
  ["직접 입력한 쪽수가 먼저다", 200, 400, 200, 50],
  ["직접 입력한 값이 없으면 책 정보를 쓴다", null, 400, 400, 25],
  ["둘 다 없으면 알 수 없다", null, null, null, null],
] as const;

describe("서재 항목의 총 쪽수와 진행률", () => {
  it.each(CASES)("목록: %s", (_name, own, book, totalPage, progress) => {
    expect(toMyBookSummaryViewModel(listItem(own, book))).toMatchObject({
      totalPage,
      progress,
    });
  });

  it.each(CASES)("상세: %s", (_name, own, book, totalPage, progress) => {
    expect(toMyBookDetailViewModel(detail(own, book))).toMatchObject({
      totalPage,
      progress,
    });
  });

  it("상세의 쪽수 문구도 직접 입력한 값을 쓴다", () => {
    expect(toMyBookDetailViewModel(detail(200, 400)).pageProgressLabel).toBe(
      "100 / 200쪽",
    );
  });
});
