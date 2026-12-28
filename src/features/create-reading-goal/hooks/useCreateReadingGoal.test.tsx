import type { QueryClient } from "@tanstack/react-query";
import { act } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { readingGoalQueryKeys } from "@/entities/reading-goal";
import { APIError, apiClient } from "@/shared/api";
import { renderHookWithClient } from "@test/render-hook-with-client";

import { useCreateReadingGoal } from "./useCreateReadingGoal";

const PAYLOAD = { year: 2026, metric: "BOOK_COUNT", targetValue: 20 } as const;

/** 새 목표가 어느 필터에 걸리는지와 상관없이 모든 목록이 낡는다. */
const LIST_KEYS = [
  readingGoalQueryKeys.list({}).queryKey,
  readingGoalQueryKeys.list({ year: 2026, month: 3 }).queryKey,
];

const seed = (client: QueryClient) => {
  for (const key of LIST_KEYS) client.setQueryData(key, []);
};

const invalidated = (client: QueryClient) =>
  LIST_KEYS.map((key) => client.getQueryState(key)?.isInvalidated);

it("성공하면 목록을 모두 무효화한다", async () => {
  const post = vi.spyOn(apiClient, "post").mockResolvedValue({});
  const { result, client } = renderHookWithClient(() => useCreateReadingGoal());
  seed(client);

  await act(() => result.current.mutateAsync(PAYLOAD));

  expect(post).toHaveBeenCalledWith("/api/reading-goal", PAYLOAD);
  expect(invalidated(client)).toEqual([true, true]);
});

it("실패하면 캐시를 건드리지 않는다", async () => {
  vi.spyOn(apiClient, "post").mockRejectedValue(APIError.network());
  const { result, client } = renderHookWithClient(() => useCreateReadingGoal());
  seed(client);

  await act(() =>
    expect(result.current.mutateAsync(PAYLOAD)).rejects.toThrow(),
  );

  expect(invalidated(client)).toEqual([false, false]);
});
