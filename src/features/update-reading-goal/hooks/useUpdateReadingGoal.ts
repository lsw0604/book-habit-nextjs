"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  readingGoalQueryKeys,
  type ReadingGoalDTO,
} from "@/entities/reading-goal";
import type { APIError } from "@/shared/api";

import {
  updateReadingGoalService,
  type RequestUpdateReadingGoalDTO,
} from "../api";

interface UpdateReadingGoalVariables {
  id: number;
  payload: RequestUpdateReadingGoalDTO;
}

export const useUpdateReadingGoal = () => {
  const { updateReadingGoal } = updateReadingGoalService;
  const queryClient = useQueryClient();

  return useMutation<ReadingGoalDTO, APIError, UpdateReadingGoalVariables>({
    mutationFn: ({ id, payload }) => updateReadingGoal(id, payload),
    onSuccess: (response, { id }) => {
      queryClient.setQueryData(
        readingGoalQueryKeys.detail(id).queryKey,
        response,
      );
      queryClient.invalidateQueries({
        queryKey: readingGoalQueryKeys.list._def,
      });
    },
  });
};
