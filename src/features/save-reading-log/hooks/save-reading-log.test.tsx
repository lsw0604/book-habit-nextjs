import type { QueryClient } from "@tanstack/react-query";
import { act } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { myBookQueryKeys } from "@/entities/my-book";
import {
  readingLogQueryKeys,
  type ReadingLogDetailDTO,
} from "@/entities/reading-log";
import { APIError, apiClient } from "@/shared/api";
import { renderHookWithClient } from "@test/render-hook-with-client";

import { useCreateReadingLog } from "./useCreateReadingLog";
import { useUpdateReadingLog } from "./useUpdateReadingLog";

const RESPONSE: ReadingLogDetailDTO = {
  id: 3,
  myBookId: 7,
  startPage: 10,
  endPage: 30,
  startTime: "2026-01-03T05:00:00.000Z",
  endTime: "2026-01-03T05:35:00.000Z",
  readingMinutes: 35,
  date: "2026-01-03T00:00:00.000Z",
  memo: null,
  createdAt: "2026-01-03T05:35:00.000Z",
  updatedAt: "2026-01-03T05:35:00.000Z",
};

const CREATE_PAYLOAD = {
  myBookId: 7,
  startPage: 10,
  endPage: 30,
  startTime: RESPONSE.startTime,
  endTime: RESPONSE.endTime,
  date: "2026-01-03",
};

/** 기록이 바뀌면 함께 낡는 조회들. */
const AFFECTED_KEYS = [
  readingLogQueryKeys.list({ myBookId: 7 }).queryKey,
  readingLogQueryKeys.list({ myBookId: 7 })._ctx.all.queryKey,
  myBookQueryKeys.detail(7).queryKey,
  myBookQueryKeys.byIsbn("9788996991342").queryKey,
  myBookQueryKeys.list({}).queryKey,
];

const OTHER_BOOK_KEY = myBookQueryKeys.detail(8).queryKey;

const seed = (client: QueryClient) => {
  for (const key of [...AFFECTED_KEYS, OTHER_BOOK_KEY]) {
    client.setQueryData(key, {});
  }
};

const invalidated = (client: QueryClient) =>
  AFFECTED_KEYS.map((key) => client.getQueryState(key)?.isInvalidated);

describe("useCreateReadingLog", () => {
  it("성공하면 관련 조회만 무효화한다", async () => {
    vi.spyOn(apiClient, "post").mockResolvedValue(RESPONSE);
    const { result, client } = renderHookWithClient(() =>
      useCreateReadingLog(),
    );
    seed(client);

    await act(() => result.current.mutateAsync(CREATE_PAYLOAD));

    expect(invalidated(client)).toEqual(AFFECTED_KEYS.map(() => true));
    expect(client.getQueryState(OTHER_BOOK_KEY)?.isInvalidated).toBe(false);
  });

  it("실패하면 캐시를 건드리지 않는다", async () => {
    vi.spyOn(apiClient, "post").mockRejectedValue(APIError.network());
    const { result, client } = renderHookWithClient(() =>
      useCreateReadingLog(),
    );
    seed(client);

    await act(() =>
      expect(result.current.mutateAsync(CREATE_PAYLOAD)).rejects.toThrow(),
    );

    expect(invalidated(client)).toEqual(AFFECTED_KEYS.map(() => false));
  });
});

describe("useUpdateReadingLog", () => {
  const variables = { id: 3, myBookId: 7, payload: { endPage: 30 } };
  const detailKey = readingLogQueryKeys.detail(3).queryKey;

  it("성공하면 관련 조회를 무효화하고 상세를 응답으로 바꾼다", async () => {
    const patch = vi.spyOn(apiClient, "patch").mockResolvedValue(RESPONSE);
    const { result, client } = renderHookWithClient(() =>
      useUpdateReadingLog(),
    );
    seed(client);

    await act(() => result.current.mutateAsync(variables));

    expect(patch).toHaveBeenCalledWith("/api/reading-log/3", { endPage: 30 });
    expect(invalidated(client)).toEqual(AFFECTED_KEYS.map(() => true));
    expect(client.getQueryState(OTHER_BOOK_KEY)?.isInvalidated).toBe(false);
    expect(client.getQueryData(detailKey)).toEqual(RESPONSE);
  });

  it("실패하면 캐시를 건드리지 않는다", async () => {
    vi.spyOn(apiClient, "patch").mockRejectedValue(APIError.network());
    const { result, client } = renderHookWithClient(() =>
      useUpdateReadingLog(),
    );
    seed(client);
    client.setQueryData(detailKey, { ...RESPONSE, endPage: 20 });

    await act(() =>
      expect(result.current.mutateAsync(variables)).rejects.toThrow(),
    );

    expect(invalidated(client)).toEqual(AFFECTED_KEYS.map(() => false));
    expect(client.getQueryData(detailKey)).toMatchObject({ endPage: 20 });
  });
});
