import type { QueryClient } from "@tanstack/react-query";
import { act } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { myBookTagQueryKeys, type MyBookTagDTO } from "@/entities/my-book-tag";
import { publicTagQueryKeys } from "@/entities/public-tag";
import { tagQueryKeys } from "@/entities/tag";
import { APIError, apiClient } from "@/shared/api";
import { renderHookWithClient } from "@test/render-hook-with-client";

import { useCreateMyBookTag } from "./useCreateMyBookTag";
import { useDeleteMyBookTag } from "./useDeleteMyBookTag";

const RESPONSE: MyBookTagDTO = {
  id: 31,
  myBookId: 7,
  tag: { id: 3, value: "심리학" },
  createdAt: "2026-01-03T05:35:00.000Z",
};

const MY_BOOK_TAG_KEY = myBookTagQueryKeys.list(7).queryKey;
const PUBLIC_TAG_KEYS = [
  publicTagQueryKeys.list({}).queryKey,
  publicTagQueryKeys.list({ isbn: "9788996991342" }).queryKey,
];
const TAG_KEYS = [
  tagQueryKeys.list({ query: "심리" }).queryKey,
  tagQueryKeys.list({ query: "ㅅㄹ" }).queryKey,
];
const OTHER_BOOK_KEY = myBookTagQueryKeys.list(8).queryKey;

const seed = (client: QueryClient) => {
  for (const key of [
    MY_BOOK_TAG_KEY,
    ...PUBLIC_TAG_KEYS,
    ...TAG_KEYS,
    OTHER_BOOK_KEY,
  ]) {
    client.setQueryData(key, []);
  }
};

const invalidated = (client: QueryClient, keys: readonly (readonly unknown[])[]) =>
  keys.map((key) => client.getQueryState(key)?.isInvalidated);

describe("useCreateMyBookTag", () => {
  const AFFECTED_KEYS = [MY_BOOK_TAG_KEY, ...TAG_KEYS, ...PUBLIC_TAG_KEYS];
  const variables = { myBookId: 7, tagValue: "심리학" };

  it("성공하면 이 책의 태그·태그 검색·인기 태그를 무효화한다", async () => {
    const post = vi.spyOn(apiClient, "post").mockResolvedValue(RESPONSE);
    const { result, client } = renderHookWithClient(() => useCreateMyBookTag());
    seed(client);

    await act(() => result.current.mutateAsync(variables));

    expect(post).toHaveBeenCalledWith("/api/my-book-tag", variables);
    expect(invalidated(client, AFFECTED_KEYS)).toEqual(
      AFFECTED_KEYS.map(() => true),
    );
    expect(invalidated(client, [OTHER_BOOK_KEY])).toEqual([false]);
  });

  it("실패하면 캐시를 건드리지 않는다", async () => {
    vi.spyOn(apiClient, "post").mockRejectedValue(APIError.network());
    const { result, client } = renderHookWithClient(() => useCreateMyBookTag());
    seed(client);

    await act(() =>
      expect(result.current.mutateAsync(variables)).rejects.toThrow(),
    );

    expect(invalidated(client, AFFECTED_KEYS)).toEqual(
      AFFECTED_KEYS.map(() => false),
    );
  });
});

describe("useDeleteMyBookTag", () => {
  const AFFECTED_KEYS = [MY_BOOK_TAG_KEY, ...PUBLIC_TAG_KEYS];
  const variables = { id: 31, myBookId: 7 };

  it("성공하면 이 책의 태그와 인기 태그만 무효화한다", async () => {
    const remove = vi.spyOn(apiClient, "delete").mockResolvedValue(undefined);
    const { result, client } = renderHookWithClient(() => useDeleteMyBookTag());
    seed(client);

    await act(() => result.current.mutateAsync(variables));

    expect(remove).toHaveBeenCalledWith("/api/my-book-tag/31");
    expect(invalidated(client, AFFECTED_KEYS)).toEqual(
      AFFECTED_KEYS.map(() => true),
    );
    // 연결만 지워지고 태그 자체는 남으므로 검색 결과는 그대로다.
    expect(invalidated(client, [...TAG_KEYS, OTHER_BOOK_KEY])).toEqual([
      false,
      false,
      false,
    ]);
  });

  it("실패하면 캐시를 건드리지 않는다", async () => {
    vi.spyOn(apiClient, "delete").mockRejectedValue(APIError.network());
    const { result, client } = renderHookWithClient(() => useDeleteMyBookTag());
    seed(client);

    await act(() =>
      expect(result.current.mutateAsync(variables)).rejects.toThrow(),
    );

    expect(invalidated(client, AFFECTED_KEYS)).toEqual(
      AFFECTED_KEYS.map(() => false),
    );
  });
});
