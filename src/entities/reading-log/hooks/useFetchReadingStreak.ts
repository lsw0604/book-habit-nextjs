"use client";

import { useQuery } from "@tanstack/react-query";

import type { APIError } from "@/shared/api";

import {
  readingLogQueryKeys,
  readingLogService,
  type ReadingLogListItemDTO,
} from "../api";
import { countReadingStreak, hasStreakBreak, toReadDateKeys } from "../lib";

/** 연속으로 읽은 날 수. BE에 전용 API가 없어 최근 기록으로 센다. */
export const useFetchReadingStreak = (today: Date) => {
  const { fetchAllReadingLogs } = readingLogService;

  return useQuery<ReadingLogListItemDTO[], APIError, number>({
    queryKey: readingLogQueryKeys.list({})._ctx.streak.queryKey,
    // 최신순으로 오므로 빈 날이 나오면 그 앞은 연속 기록과 상관없다.
    queryFn: () =>
      fetchAllReadingLogs({}, (items) => hasStreakBreak(toReadDateKeys(items))),
    select: (items) => countReadingStreak(toReadDateKeys(items), today),
  });
};
