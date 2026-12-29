import type { QueryClient } from "@tanstack/react-query";
import { act } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { quoteQueryKeys } from "@/entities/quote";
import { APIError, apiClient } from "@/shared/api";
import { renderHookWithClient } from "@test/render-hook-with-client";

import { useCreateQuote } from "./useCreateQuote";
import { useUpdateQuote } from "./useUpdateQuote";

const VALUES = { page: 42, content: "문장" };
const KEYS = [7, 8].map((myBookId) => quoteQueryKeys.list(myBookId).queryKey);

const seed = (client: QueryClient) =>
  KEYS.forEach((key) => client.setQueryData(key, []));

const invalidated = (client: QueryClient) =>
  KEYS.map((key) => client.getQueryState(key)?.isInvalidated);

const renderMutations = () =>
  renderHookWithClient(() => ({
    create: useCreateQuote(),
    update: useUpdateQuote(),
  }));

type Mutations = ReturnType<typeof renderMutations>["result"]["current"];

const CASES: [string, "post" | "patch", (m: Mutations) => Promise<unknown>][] =
  [
    ["작성", "post", (m) => m.create.mutateAsync({ myBookId: 7, ...VALUES })],
    [
      "수정",
      "patch",
      (m) => m.update.mutateAsync({ id: 3, myBookId: 7, payload: VALUES }),
    ],
  ];

it.each(CASES)("%s하면 그 책의 목록만 갱신한다", async (_name, method, run) => {
  vi.spyOn(apiClient, method).mockResolvedValue({});
  const { result, client } = renderMutations();
  seed(client);

  await act(() => run(result.current));

  expect(invalidated(client)).toEqual([true, false]);
});

it.each(CASES)("%s에 실패하면 그대로 둔다", async (_name, method, run) => {
  vi.spyOn(apiClient, method).mockRejectedValue(APIError.network());
  const { result, client } = renderMutations();
  seed(client);

  await act(() => expect(run(result.current)).rejects.toThrow());

  expect(invalidated(client)).toEqual([false, false]);
});
