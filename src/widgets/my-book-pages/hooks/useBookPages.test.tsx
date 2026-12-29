import { act, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import type { QuoteDTO } from "@/entities/quote";
import type { ReadingLogListItemDTO } from "@/entities/reading-log";
import { APIError, apiClient } from "@/shared/api";
import { renderHookWithClient } from "@test/render-hook-with-client";

import { useBookPages, type BookPages } from "./useBookPages";

const LOG: ReadingLogListItemDTO = {
  id: 1,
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
  book: { title: "미움받을 용기", thumbnail: null },
};

const toQuote = (id: number, page: number): QuoteDTO => ({
  id,
  myBookId: 7,
  page,
  content: `문장 ${id}`,
  createdAt: "2026-01-03T05:00:00.000Z",
});

type Answer<T> = () => Promise<T>;

const giveLogs: Answer<ReadingLogListItemDTO[]> = async () => [LOG];
const giveQuotes: Answer<QuoteDTO[]> = async () => [
  toQuote(1, 42),
  toQuote(2, 5),
];
const fail = async () => {
  throw APIError.network();
};
const never = () => new Promise<never>(() => {});

/** 응답을 도중에 바꿀 수 있게 객체로 둔다. */
const mockServer = (server: {
  logs: Answer<ReadingLogListItemDTO[]>;
  quotes: Answer<QuoteDTO[]>;
}) =>
  vi.spyOn(apiClient, "get").mockImplementation(async (url) => {
    if (url === "/api/quote") return (await server.quotes()) as never;
    return {
      meta: { hasNextPage: false },
      items: await server.logs(),
    } as never;
  });

const names = ({ entries }: BookPages) =>
  entries.map(({ kind, page }) => `${kind} ${page}`);

const countCalls = (get: ReturnType<typeof mockServer>, url: string): number =>
  get.mock.calls.filter(([called]) => called === url).length;

it("둘 다 받으면 쪽 순서로 합친다", async () => {
  mockServer({ logs: giveLogs, quotes: giveQuotes });
  const { result } = renderHookWithClient(() => useBookPages(7));

  await waitFor(() => expect(result.current.isPending).toBe(false));

  expect(names(result.current)).toEqual(["quote 5", "log 10", "quote 42"]);
  expect(result.current).toMatchObject({ isError: false, failedPart: null });
});

it("하나라도 처음 받는 중이면 기다린다", async () => {
  mockServer({ logs: giveLogs, quotes: never });
  const { result } = renderHookWithClient(() => useBookPages(7));

  await waitFor(() => expect(names(result.current)).toEqual(["log 10"]));

  expect(result.current.isPending).toBe(true);
});

it("인용구만 실패하면 기록은 보인다", async () => {
  mockServer({ logs: giveLogs, quotes: fail });
  const { result } = renderHookWithClient(() => useBookPages(7));

  await waitFor(() => expect(result.current.isPending).toBe(false));

  expect(names(result.current)).toEqual(["log 10"]);
  expect(result.current).toMatchObject({
    isError: false,
    failedPart: "인용구",
    isRetrying: false,
  });
});

it("다시 시도하는 동안에도 보이던 글이 남고, 못 받은 쪽만 다시 부른다", async () => {
  const server = { logs: giveLogs, quotes: fail as Answer<QuoteDTO[]> };
  const get = mockServer(server);
  const { result } = renderHookWithClient(() => useBookPages(7));
  await waitFor(() => expect(result.current.failedPart).toBe("인용구"));

  server.quotes = never;
  act(() => result.current.retry());

  await waitFor(() => expect(result.current.isRetrying).toBe(true));
  expect(result.current).toMatchObject({
    isPending: false,
    failedPart: "인용구",
  });
  expect(names(result.current)).toEqual(["log 10"]);
  expect(countCalls(get, "/api/quote")).toBe(2);
  expect(countCalls(get, "/api/reading-log")).toBe(1);
});

it("둘 다 실패하면 오류이고, 다시 시도하면 둘 다 다시 부른다", async () => {
  const server = {
    logs: fail as Answer<ReadingLogListItemDTO[]>,
    quotes: fail as Answer<QuoteDTO[]>,
  };
  mockServer(server);
  const { result } = renderHookWithClient(() => useBookPages(7));

  await waitFor(() => expect(result.current.isError).toBe(true));
  expect(result.current.error).toBeInstanceOf(APIError);
  expect(result.current.failedPart).toBeNull();

  server.logs = giveLogs;
  server.quotes = giveQuotes;
  act(() => result.current.retry());

  await waitFor(() => expect(result.current.entries).toHaveLength(3));
  expect(result.current.isError).toBe(false);
});
