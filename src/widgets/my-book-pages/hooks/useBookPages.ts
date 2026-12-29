"use client";

import { useMemo } from "react";

import { useFetchQuotes } from "@/entities/quote";
import { useFetchReadingLogsInRange } from "@/entities/reading-log";
import type { APIError } from "@/shared/api";

import { toBookPageEntries, type BookPageEntry } from "../lib";

export interface BookPages {
  entries: BookPageEntry[];
  /** 처음 불러오는 중. 하나라도 처음 받는 중이면 참이다. */
  isPending: boolean;
  /** 둘 다 받지 못했다. */
  isError: boolean;
  error: APIError | null;
  /** 한쪽만 받지 못했을 때 그 이름. */
  failedPart: "독서 기록" | "인용구" | null;
  isRetrying: boolean;
  /** 받지 못한 쪽만 다시 부른다. */
  retry: () => void;
}

/**
 * 받아 둔 것 없이 다시 부르면 조회는 `pending`으로 돌아간다. 그것까지 "처음"으로 보면 다시
 * 시도하는 동안 이미 보이던 글이 스켈레톤으로 바뀐다.
 */
const isFirstLoad = (query: {
  isPending: boolean;
  errorUpdateCount: number;
}): boolean => query.isPending && query.errorUpdateCount === 0;

/** 책 한 권의 기록과 인용구를 쪽 순서로 합친다. */
export const useBookPages = (myBookId: number): BookPages => {
  const logs = useFetchReadingLogsInRange({ myBookId });
  const quotes = useFetchQuotes(myBookId);

  const entries = useMemo(
    () => toBookPageEntries(logs.data ?? [], quotes.data ?? []),
    [logs.data, quotes.data],
  );

  const isPending =
    isFirstLoad(logs) ||
    isFirstLoad(quotes) ||
    // 둘 다 실패한 뒤 다시 부를 때는 보여 줄 글이 없다.
    (logs.isPending && quotes.isPending);

  // 받아 둔 글이 있으면 다시 불러오기가 실패해도 계속 보여 주므로 `isError`를 쓰지 않는다.
  const isLogsMissing = !isPending && logs.data === undefined;
  const isQuotesMissing = !isPending && quotes.data === undefined;
  const isError = isLogsMissing && isQuotesMissing;

  return {
    entries,
    isPending,
    isError,
    error: logs.error ?? quotes.error,
    failedPart: isError
      ? null
      : isLogsMissing
        ? "독서 기록"
        : isQuotesMissing
          ? "인용구"
          : null,
    isRetrying:
      (isLogsMissing && logs.isFetching) ||
      (isQuotesMissing && quotes.isFetching),
    retry: () => {
      if (isLogsMissing) logs.refetch();
      if (isQuotesMissing) quotes.refetch();
    },
  };
};
