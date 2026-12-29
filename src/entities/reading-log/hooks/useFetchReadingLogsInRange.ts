"use client";

import { useQuery } from "@tanstack/react-query";

import type { APIError } from "@/shared/api";

import {
  readingLogQueryKeys,
  readingLogService,
  type ReadingLogListItemDTO,
  type ReadingLogRangeParamsDTO,
} from "../api";
import { selectReadingLogItems } from "../lib";
import type { ReadingLogSummary } from "../model";

/** 기간 안의 기록을 빠짐없이 불러온다. 한 달치를 더하거나 캘린더에 그릴 때 쓴다. */
export const useFetchReadingLogsInRange = (
  params: ReadingLogRangeParamsDTO,
) => {
  const { fetchAllReadingLogs } = readingLogService;

  return useQuery<ReadingLogListItemDTO[], APIError, ReadingLogSummary[]>({
    queryKey: readingLogQueryKeys.list(params)._ctx.all.queryKey,
    queryFn: () => fetchAllReadingLogs(params),
    select: selectReadingLogItems,
  });
};
