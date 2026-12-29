import type { QueryClient } from "@tanstack/react-query";
import { act } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { myBookQueryKeys } from "@/entities/my-book";
import { readingLogQueryKeys } from "@/entities/reading-log";
import { APIError, apiClient } from "@/shared/api";
import { renderHookWithClient } from "@test/render-hook-with-client";

import { useDeleteReadingLog } from "./useDeleteReadingLog";

const AFFECTED_KEYS = [
  readingLogQueryKeys.list({ myBookId: 7 }).queryKey,
  readingLogQueryKeys.list({ myBookId: 7 })._ctx.all.queryKey,
  myBookQueryKeys.detail(7).queryKey,
  myBookQueryKeys.byIsbn("9788996991342").queryKey,
  myBookQueryKeys.list({}).queryKey,
];
const OTHER_BOOK_KEY = myBookQueryKeys.detail(8).queryKey;
const DELETED_KEY = readingLogQueryKeys.detail(3).queryKey;

const seed = (client: QueryClient) => {
  for (const key of [...AFFECTED_KEYS, OTHER_BOOK_KEY, DELETED_KEY]) {
    client.setQueryData(key, {});
  }
};

const invalidated = (client: QueryClient) =>
  AFFECTED_KEYS.map((key) => client.getQueryState(key)?.isInvalidated);

it("성공하면 관련 조회를 무효화하고 지운 기록의 상세를 없앤다", async () => {
  const remove = vi.spyOn(apiClient, "delete").mockResolvedValue(undefined);
  const { result, client } = renderHookWithClient(() => useDeleteReadingLog());
  seed(client);

  await act(() => result.current.mutateAsync({ id: 3, myBookId: 7 }));

  expect(remove).toHaveBeenCalledWith("/api/reading-log/3");
  expect(invalidated(client)).toEqual(AFFECTED_KEYS.map(() => true));
  expect(client.getQueryState(OTHER_BOOK_KEY)?.isInvalidated).toBe(false);
  expect(client.getQueryState(DELETED_KEY)).toBeUndefined();
});

it("실패하면 캐시를 건드리지 않는다", async () => {
  vi.spyOn(apiClient, "delete").mockRejectedValue(APIError.network());
  const { result, client } = renderHookWithClient(() => useDeleteReadingLog());
  seed(client);

  await act(() =>
    expect(
      result.current.mutateAsync({ id: 3, myBookId: 7 }),
    ).rejects.toThrow(),
  );

  expect(invalidated(client)).toEqual(AFFECTED_KEYS.map(() => false));
  expect(client.getQueryState(DELETED_KEY)).toBeDefined();
});
