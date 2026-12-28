import { act, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { apiClient } from "@/shared/api";
import { renderHookWithClient } from "@test/render-hook-with-client";

import type { ReadingLogListItemDTO } from "../api";
import { useFetchReadingLogPages } from "./useFetchReadingLogPages";

const TOTAL_COUNT = 25;
const PAGE_SIZE = 20;

const toItem = (id: number): ReadingLogListItemDTO => ({
  id,
  myBookId: 7,
  startPage: 0,
  endPage: 10,
  startTime: "2026-01-03T05:00:00.000Z",
  endTime: "2026-01-03T05:30:00.000Z",
  readingMinutes: 30,
  date: "2026-01-03T00:00:00.000Z",
  memo: null,
  createdAt: "2026-01-03T05:30:00.000Z",
  updatedAt: "2026-01-03T05:30:00.000Z",
  book: { title: "미움받을 용기", thumbnail: null },
});

const toPage = (page: number) => {
  const offset = (page - 1) * PAGE_SIZE;
  const count = Math.min(PAGE_SIZE, TOTAL_COUNT - offset);

  return {
    meta: {
      totalCount: TOTAL_COUNT,
      totalPages: 2,
      currentPage: page,
      hasNextPage: page < 2,
      hasPrevPage: page > 1,
    },
    items: Array.from({ length: count }, (_, index) =>
      toItem(offset + index + 1),
    ),
  };
};

it("20개가 넘는 기록을 이어서 불러온다", async () => {
  const get = vi
    .spyOn(apiClient, "get")
    .mockImplementation(async (_url, config) => toPage(config?.params.page));

  const { result } = renderHookWithClient(() =>
    useFetchReadingLogPages({ myBookId: 7 }),
  );

  await waitFor(() => expect(result.current.data?.items).toHaveLength(20));
  expect(result.current.data?.totalCount).toBe(25);
  expect(result.current.hasNextPage).toBe(true);

  await act(async () => {
    await result.current.fetchNextPage();
  });

  await waitFor(() => expect(result.current.data?.items).toHaveLength(25));
  expect(result.current.hasNextPage).toBe(false);
  expect(get.mock.calls.map(([, config]) => config?.params)).toEqual([
    { myBookId: 7, page: 1 },
    { myBookId: 7, page: 2 },
  ]);
});
