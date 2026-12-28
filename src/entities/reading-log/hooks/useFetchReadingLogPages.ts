"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import type { APIError, ResponsePagination } from "@/shared/api";

import {
  readingLogQueryKeys,
  readingLogService,
  type ReadingLogListItemDTO,
  type ReadingLogPagesParamsDTO,
} from "../api";
import { selectReadingLogPages } from "../lib";
import type { ReadingLogPages } from "../model";

const INITIAL_PAGE = 1;

/**
 * 독서 기록을 이어서 불러온다. BE가 한 번에 20개만 내려주므로, 기록을 빠짐없이
 * 보여줘야 하는 화면은 `useFetchReadingLogs` 대신 이 훅을 쓴다.
 */
export const useFetchReadingLogPages = (
  params: ReadingLogPagesParamsDTO = {},
) => {
  const { fetchReadingLogs } = readingLogService;

  return useInfiniteQuery<
    ResponsePagination<ReadingLogListItemDTO>,
    APIError,
    ReadingLogPages,
    ReturnType<typeof readingLogQueryKeys.infiniteList>["queryKey"],
    number
  >({
    queryKey: readingLogQueryKeys.infiniteList(params).queryKey,
    queryFn: ({ pageParam }) => fetchReadingLogs({ ...params, page: pageParam }),
    initialPageParam: INITIAL_PAGE,
    getNextPageParam: ({ meta }) =>
      meta.hasNextPage ? meta.currentPage + 1 : undefined,
    select: selectReadingLogPages,
  });
};
