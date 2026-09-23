"use client";

import { useQuery } from "@tanstack/react-query";

import type { APIError } from "@/shared/api";

import {
  readingGoalQueryKeys,
  readingGoalService,
  type ReadingGoalDTO,
} from "../api";
import { toReadingGoalViewModel } from "../lib";
import type { ReadingGoal } from "../model";

export const useFetchReadingGoalDetail = (id: number) => {
  const { fetchReadingGoalDetail } = readingGoalService;

  return useQuery<ReadingGoalDTO, APIError, ReadingGoal>({
    queryKey: readingGoalQueryKeys.detail(id).queryKey,
    queryFn: () => fetchReadingGoalDetail(id),
    select: toReadingGoalViewModel,
    // 라우트 파라미터가 숫자가 아니면 NaN이 된다. 그 상태로 조회하면 무의미한 404다.
    enabled: Number.isFinite(id),
  });
};
