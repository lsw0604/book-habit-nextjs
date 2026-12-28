"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { readingGoalQueryKeys } from "@/entities/reading-goal";
import type { APIError } from "@/shared/api";

import { deleteReadingGoalService } from "../api";

export const useDeleteReadingGoal = () => {
  const { deleteReadingGoal } = deleteReadingGoalService;
  const queryClient = useQueryClient();

  return useMutation<void, APIError, number>({
    mutationFn: (id) => deleteReadingGoal(id),
    onSuccess: (_response, id) => {
      queryClient.removeQueries({
        queryKey: readingGoalQueryKeys.detail(id).queryKey,
      });
      queryClient.invalidateQueries({
        queryKey: readingGoalQueryKeys.list._def,
      });
    },
  });
};
