"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import type { ReadingLogDetailDTO } from "@/entities/reading-log";
import type { APIError } from "@/shared/api";

import { saveReadingLogService, type RequestCreateReadingLogDTO } from "../api";
import { invalidateReadingLogCaches } from "../lib";

export const useCreateReadingLog = () => {
  const { createReadingLog } = saveReadingLogService;
  const queryClient = useQueryClient();

  return useMutation<ReadingLogDetailDTO, APIError, RequestCreateReadingLogDTO>(
    {
      mutationFn: (payload) => createReadingLog(payload),
      onSuccess: (_response, { myBookId }) => {
        invalidateReadingLogCaches(queryClient, myBookId);
      },
    },
  );
};
