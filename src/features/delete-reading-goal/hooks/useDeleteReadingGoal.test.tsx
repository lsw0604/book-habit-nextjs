import type { QueryClient } from "@tanstack/react-query";
import { act } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { readingGoalQueryKeys } from "@/entities/reading-goal";
import { APIError, apiClient } from "@/shared/api";
import { renderHookWithClient } from "@test/render-hook-with-client";

import { useDeleteReadingGoal } from "./useDeleteReadingGoal";

const LIST_KEYS = [
  readingGoalQueryKeys.list({}).queryKey,
  readingGoalQueryKeys.list({ year: 2026, month: 3 }).queryKey,
];
const DELETED_KEY = readingGoalQueryKeys.detail(3).queryKey;
const OTHER_DETAIL_KEY = readingGoalQueryKeys.detail(4).queryKey;

const seed = (client: QueryClient) => {
  for (const key of [...LIST_KEYS, DELETED_KEY, OTHER_DETAIL_KEY]) {
    client.setQueryData(key, {});
  }
};

const invalidated = (client: QueryClient) =>
  LIST_KEYS.map((key) => client.getQueryState(key)?.isInvalidated);

it("성공하면 목록을 무효화하고 지운 목표의 상세만 없앤다", async () => {
  const remove = vi.spyOn(apiClient, "delete").mockResolvedValue(undefined);
  const { result, client } = renderHookWithClient(() => useDeleteReadingGoal());
  seed(client);

  await act(() => result.current.mutateAsync(3));

  expect(remove).toHaveBeenCalledWith("/api/reading-goal/3");
  expect(invalidated(client)).toEqual([true, true]);
  expect(client.getQueryState(DELETED_KEY)).toBeUndefined();
  expect(client.getQueryState(OTHER_DETAIL_KEY)).toBeDefined();
});

it("실패하면 캐시를 건드리지 않는다", async () => {
  vi.spyOn(apiClient, "delete").mockRejectedValue(APIError.network());
  const { result, client } = renderHookWithClient(() => useDeleteReadingGoal());
  seed(client);

  await act(() => expect(result.current.mutateAsync(3)).rejects.toThrow());

  expect(invalidated(client)).toEqual([false, false]);
  expect(client.getQueryState(DELETED_KEY)).toBeDefined();
});
