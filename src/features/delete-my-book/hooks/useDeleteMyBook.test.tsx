import type { QueryClient } from "@tanstack/react-query";
import { act } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";

import { myBookQueryKeys } from "@/entities/my-book";
import { readingLogQueryKeys } from "@/entities/reading-log";
import { APIError, apiClient } from "@/shared/api";
import { renderHookWithClient } from "@test/render-hook-with-client";

import { useDeleteMyBook } from "./useDeleteMyBook";

const { replace, usePathname } = vi.hoisted(() => ({
  replace: vi.fn(),
  usePathname: vi.fn(),
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
  usePathname,
}));

const MY_BOOK = { id: 7, book: { isbn: "9788996991342" } };
const OTHER_BOOK = { id: 8, book: { isbn: "9788937460449" } };

const LIST_KEY = myBookQueryKeys.list({}).queryKey;
/** 홈처럼 여러 책의 기록을 모아 보는 조회. */
const LOGS_KEY = readingLogQueryKeys.list({})._ctx.streak.queryKey;
const DETAIL_KEY = myBookQueryKeys.detail(7).queryKey;
const BY_ISBN_KEY = myBookQueryKeys.byIsbn("9788996991342").queryKey;
const OTHER_BY_ISBN_KEY = myBookQueryKeys.byIsbn("9788937460449").queryKey;

const seed = (client: QueryClient) => {
  client.setQueryData(LIST_KEY, {});
  client.setQueryData(LOGS_KEY, []);
  client.setQueryData(DETAIL_KEY, MY_BOOK);
  client.setQueryData(BY_ISBN_KEY, MY_BOOK);
  client.setQueryData(OTHER_BY_ISBN_KEY, OTHER_BOOK);
};

beforeEach(() => {
  replace.mockReset();
  usePathname.mockReturnValue("/search/9788996991342");
});

it("성공하면 그 책만 서재에 없는 것으로 바꾸고 목록을 무효화한다", async () => {
  const remove = vi.spyOn(apiClient, "delete").mockResolvedValue(undefined);
  const { result, client } = renderHookWithClient(() => useDeleteMyBook());
  seed(client);

  await act(() => result.current.mutateAsync(7));

  expect(remove).toHaveBeenCalledWith("/api/my-book/7");
  expect(client.getQueryData(BY_ISBN_KEY)).toBeNull();
  expect(client.getQueryData(OTHER_BY_ISBN_KEY)).toEqual(OTHER_BOOK);
  expect(client.getQueryState(DETAIL_KEY)).toBeUndefined();
  expect(client.getQueryState(LIST_KEY)?.isInvalidated).toBe(true);
  expect(client.getQueryState(LOGS_KEY)?.isInvalidated).toBe(true);
  expect(replace).not.toHaveBeenCalled();
});

it("지운 책의 서재 상세에 있었으면 서재 목록으로 옮긴다", async () => {
  usePathname.mockReturnValue("/library/7");
  vi.spyOn(apiClient, "delete").mockResolvedValue(undefined);
  const { result } = renderHookWithClient(() => useDeleteMyBook());

  await act(() => result.current.mutateAsync(7));

  expect(replace).toHaveBeenCalledWith("/library");
});

// 상세 캐시는 보는 화면이 없으면 먼저 사라질 수 있다. 그때도 책이 빠진 것처럼 보이면 안 된다.
it("실패하면 상세 캐시가 없어도 서재에 있는 것으로 남는다", async () => {
  vi.spyOn(apiClient, "delete").mockRejectedValue(APIError.network());
  const { result, client } = renderHookWithClient(() => useDeleteMyBook());
  seed(client);
  client.removeQueries({ queryKey: DETAIL_KEY });

  await act(() =>
    expect(result.current.mutateAsync(7)).rejects.toThrow(),
  );

  expect(client.getQueryData(BY_ISBN_KEY)).toEqual(MY_BOOK);
  expect(client.getQueryState(LIST_KEY)?.isInvalidated).toBe(false);
});
