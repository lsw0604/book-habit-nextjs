"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  readingGoalQueryKeys,
  type ReadingGoalDTO,
} from "@/entities/reading-goal";
import type { APIError } from "@/shared/api";

import {
  createReadingGoalService,
  type RequestCreateReadingGoalDTO,
} from "../api";

export const useCreateReadingGoal = () => {
  const { createReadingGoal } = createReadingGoalService;
  const queryClient = useQueryClient();

  return useMutation<ReadingGoalDTO, APIError, RequestCreateReadingGoalDTO>({
    mutationFn: createReadingGoal,
    onSuccess: () => {
      // 새 목표가 어느 year/month 필터 목록에 들어갈지 모르니 목록 전체를 무효화한다.
      queryClient.invalidateQueries({
        queryKey: readingGoalQueryKeys.list._def,
      });
    },
  });
};
