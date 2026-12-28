"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { myBookTagQueryKeys, type MyBookTagDTO } from "@/entities/my-book-tag";
import { publicTagQueryKeys } from "@/entities/public-tag";
import { tagQueryKeys } from "@/entities/tag";
import type { APIError } from "@/shared/api";

import { manageMyBookTagService, type RequestCreateMyBookTagDTO } from "../api";

export const useCreateMyBookTag = () => {
  const { createMyBookTag } = manageMyBookTagService;
  const queryClient = useQueryClient();

  return useMutation<MyBookTagDTO, APIError, RequestCreateMyBookTagDTO>({
    mutationFn: (payload) => createMyBookTag(payload),
    onSuccess: (_response, { myBookId }) => {
      queryClient.invalidateQueries({
        queryKey: myBookTagQueryKeys.list(myBookId).queryKey,
      });
      // 없던 값이면 서버가 태그를 새로 만들어 검색 결과도 달라진다.
      queryClient.invalidateQueries({ queryKey: tagQueryKeys.list._def });
      queryClient.invalidateQueries({ queryKey: publicTagQueryKeys.list._def });
    },
  });
};
