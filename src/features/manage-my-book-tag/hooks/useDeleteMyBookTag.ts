"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { myBookTagQueryKeys } from "@/entities/my-book-tag";
import { publicTagQueryKeys } from "@/entities/public-tag";
import type { APIError } from "@/shared/api";

import { manageMyBookTagService } from "../api";

interface DeleteMyBookTagVariables {
  /** 서재 항목–태그 연결의 ID(`MyBookTag.id`). */
  id: number;
  /** 응답에 없어 갱신할 목록을 찾으려고 함께 받는다. */
  myBookId: number;
}

export const useDeleteMyBookTag = () => {
  const { deleteMyBookTag } = manageMyBookTagService;
  const queryClient = useQueryClient();

  return useMutation<void, APIError, DeleteMyBookTagVariables>({
    mutationFn: ({ id }) => deleteMyBookTag(id),
    onSuccess: (_response, { myBookId }) => {
      queryClient.invalidateQueries({
        queryKey: myBookTagQueryKeys.list(myBookId).queryKey,
      });
      queryClient.invalidateQueries({ queryKey: publicTagQueryKeys.list._def });
    },
  });
};
