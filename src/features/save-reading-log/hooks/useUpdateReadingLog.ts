"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  readingLogQueryKeys,
  type ReadingLogDetailDTO,
} from "@/entities/reading-log";
import type { APIError } from "@/shared/api";

import { saveReadingLogService, type RequestUpdateReadingLogDTO } from "../api";
import { invalidateReadingLogCaches } from "../lib";

interface UpdateReadingLogVariables {
  id: number;
  myBookId: number;
  payload: RequestUpdateReadingLogDTO;
}

export const useUpdateReadingLog = () => {
  const { updateReadingLog } = saveReadingLogService;
  const queryClient = useQueryClient();

  return useMutation<ReadingLogDetailDTO, APIError, UpdateReadingLogVariables>({
    mutationFn: ({ id, payload }) => updateReadingLog(id, payload),
    onSuccess: (response, { id, myBookId }) => {
      queryClient.setQueryData(
        readingLogQueryKeys.detail(id).queryKey,
        response,
      );
      invalidateReadingLogCaches(queryClient, myBookId);
    },
  });
};
