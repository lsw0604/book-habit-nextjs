import { waitFor } from "@testing-library/react";
import { format, subDays } from "date-fns";
import { expect, it, vi } from "vitest";

import { apiClient } from "@/shared/api";
import { renderHookWithClient } from "@test/render-hook-with-client";

import { readingLogQueryKeys } from "../api";
import { useFetchReadingLogsInRange } from "./useFetchReadingLogsInRange";
import { useFetchReadingStreak } from "./useFetchReadingStreak";

const TODAY = new Date(2026, 2, 10);

/** `ago`일 전에 읽은 기록. */
const log = (ago: number) => ({
  id: ago,
  myBookId: 7,
  startPage: 0,
  endPage: 10,
  startTime: "2026-01-01T05:00:00.000Z",
  endTime: "2026-01-01T05:30:00.000Z",
  readingMinutes: 30,
  date: `${format(subDays(TODAY, ago), "yyyy-MM-dd")}T00:00:00.000Z`,
  memo: null,
  book: { title: "책", thumbnail: null },
});

const page = (agos: number[], hasNextPage: boolean) => ({
  meta: { totalCount: 0, totalPages: 0, currentPage: 0, hasNextPage },
  items: agos.map(log),
});

it("연속 기록이 한 페이지를 넘으면 끊길 때까지만 이어서 불러온다", async () => {
  const get = vi
    .spyOn(apiClient, "get")
    .mockResolvedValueOnce(page([0, 1, 2], true))
    .mockResolvedValueOnce(page([3, 4, 9], true));
  const { result } = renderHookWithClient(() => useFetchReadingStreak(TODAY));

  await waitFor(() => expect(result.current.data).toBe(5));
  expect(get).toHaveBeenCalledTimes(2);
});

it("기간의 기록은 마지막 페이지까지 모두 모은다", async () => {
  const get = vi
    .spyOn(apiClient, "get")
    .mockResolvedValueOnce(page([0, 1], true))
    .mockResolvedValueOnce(page([2], false));
  const range = { from: "2026-03-01", to: "2026-03-31" };
  const { result } = renderHookWithClient(() =>
    useFetchReadingLogsInRange(range),
  );

  await waitFor(() => expect(result.current.data).toHaveLength(3));
  expect(get).toHaveBeenLastCalledWith("/api/reading-log", {
    params: { ...range, page: 2, limit: 100 },
  });
});

// 저장·삭제는 `list._def`만 무효화한다. 키가 그 아래 있지 않으면 홈이 낡은 채 남는다.
it("기록을 저장하면 갱신되는 키 아래에 있다", async () => {
  vi.spyOn(apiClient, "get").mockResolvedValue(page([], false));
  const { result, client } = renderHookWithClient(() => ({
    streak: useFetchReadingStreak(TODAY),
    range: useFetchReadingLogsInRange({ from: "2026-03-01", to: "2026-03-31" }),
  }));
  await waitFor(() => expect(result.current.range.data).toBeDefined());

  expect(
    client.getQueryCache().findAll({ queryKey: readingLogQueryKeys.list._def }),
  ).toHaveLength(2);
});
