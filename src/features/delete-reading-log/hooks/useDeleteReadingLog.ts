"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { myBookQueryKeys } from "@/entities/my-book";
import { readingLogQueryKeys } from "@/entities/reading-log";
import type { APIError } from "@/shared/api";

import { deleteReadingLogService } from "../api";

interface DeleteReadingLogVariables {
  id: number;
  /** 삭제 응답에는 데이터가 없어서, 어느 책을 다시 조회할지 호출부가 알려줘야 한다. */
  myBookId: number;
}

export const useDeleteReadingLog = () => {
  const { deleteReadingLog } = deleteReadingLogService;
  const queryClient = useQueryClient();

  return useMutation<void, APIError, DeleteReadingLogVariables>({
    mutationFn: ({ id }) => deleteReadingLog(id),
    onSuccess: (_response, { id, myBookId }) => {
      queryClient.removeQueries({
        queryKey: readingLogQueryKeys.detail(id).queryKey,
      });

      // 서버가 남은 기록을 기준으로 책의 진행 쪽수를 다시 계산하므로 서재도 함께 낡는다.
      const staleKeys = [
        readingLogQueryKeys.list._def,
        readingLogQueryKeys.infiniteList._def,
        myBookQueryKeys.detail(myBookId).queryKey,
        myBookQueryKeys.byIsbn._def,
        myBookQueryKeys.list._def,
      ];

      for (const queryKey of staleKeys) {
        queryClient.invalidateQueries({ queryKey });
      }
    },
  });
};
