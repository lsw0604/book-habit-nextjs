import type { QueryClient } from "@tanstack/react-query";
import { act } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import {
  readingGoalQueryKeys,
  type ReadingGoalDTO,
} from "@/entities/reading-goal";
import { APIError, apiClient } from "@/shared/api";
import { renderHookWithClient } from "@test/render-hook-with-client";

import { useUpdateReadingGoal } from "./useUpdateReadingGoal";

const BEFORE: ReadingGoalDTO = {
  id: 3,
  year: 2026,
  month: 3,
  metric: "BOOK_COUNT",
  targetValue: 10,
  createdAt: "2026-01-03T05:00:00.000Z",
  updatedAt: "2026-01-03T05:00:00.000Z",
};
const RESPONSE: ReadingGoalDTO = { ...BEFORE, targetValue: 20 };
const VARIABLES = { id: 3, payload: { targetValue: 20 } };

const LIST_KEYS = [
  readingGoalQueryKeys.list({}).queryKey,
  readingGoalQueryKeys.list({ year: 2026, month: 3 }).queryKey,
];
const DETAIL_KEY = readingGoalQueryKeys.detail(3).queryKey;
const OTHER_DETAIL_KEY = readingGoalQueryKeys.detail(4).queryKey;

const seed = (client: QueryClient) => {
  for (const key of LIST_KEYS) client.setQueryData(key, []);
  client.setQueryData(DETAIL_KEY, BEFORE);
  client.setQueryData(OTHER_DETAIL_KEY, { ...BEFORE, id: 4 });
};

const invalidated = (client: QueryClient) =>
  LIST_KEYS.map((key) => client.getQueryState(key)?.isInvalidated);

it("성공하면 목록을 무효화하고 상세를 응답으로 바꾼다", async () => {
  const patch = vi.spyOn(apiClient, "patch").mockResolvedValue(RESPONSE);
  const { result, client } = renderHookWithClient(() => useUpdateReadingGoal());
  seed(client);

  await act(() => result.current.mutateAsync(VARIABLES));

  expect(patch).toHaveBeenCalledWith("/api/reading-goal/3", {
    targetValue: 20,
  });
  expect(invalidated(client)).toEqual([true, true]);
  expect(client.getQueryData(DETAIL_KEY)).toEqual(RESPONSE);
  expect(client.getQueryState(OTHER_DETAIL_KEY)?.isInvalidated).toBe(false);
});

it("실패하면 캐시를 건드리지 않는다", async () => {
  vi.spyOn(apiClient, "patch").mockRejectedValue(APIError.network());
  const { result, client } = renderHookWithClient(() => useUpdateReadingGoal());
  seed(client);

  await act(() =>
    expect(result.current.mutateAsync(VARIABLES)).rejects.toThrow(),
  );

  expect(invalidated(client)).toEqual([false, false]);
  expect(client.getQueryData(DETAIL_KEY)).toEqual(BEFORE);
});
