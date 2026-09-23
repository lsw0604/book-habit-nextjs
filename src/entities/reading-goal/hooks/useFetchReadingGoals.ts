"use client";

import { useQuery } from "@tanstack/react-query";

import type { APIError } from "@/shared/api";

import {
  readingGoalQueryKeys,
  readingGoalService,
  type ReadingGoalDTO,
  type ReadingGoalListParamsDTO,
} from "../api";
import { selectReadingGoalList } from "../lib";
import type { ReadingGoal } from "../model";

/** 독서 목표 목록을 조회한다. 정렬 기준은 `selectReadingGoalList` 참고. */
export const useFetchReadingGoals = (params: ReadingGoalListParamsDTO = {}) => {
  const { fetchReadingGoals } = readingGoalService;

  return useQuery<ReadingGoalDTO[], APIError, ReadingGoal[]>({
    queryKey: readingGoalQueryKeys.list(params).queryKey,
    queryFn: () => fetchReadingGoals(params),
    select: selectReadingGoalList,
  });
};
