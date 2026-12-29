"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { quoteQueryKeys } from "@/entities/quote";
import type { APIError } from "@/shared/api";

import { deleteQuoteService } from "../api";

interface DeleteQuoteVariables {
  id: number;
  /** 삭제 응답에는 데이터가 없어서, 어느 책을 다시 조회할지 호출부가 알려줘야 한다. */
  myBookId: number;
}

export const useDeleteQuote = () => {
  const { deleteQuote } = deleteQuoteService;
  const queryClient = useQueryClient();

  return useMutation<void, APIError, DeleteQuoteVariables>({
    mutationFn: ({ id }) => deleteQuote(id),
    onSuccess: (_response, { myBookId }) => {
      queryClient.invalidateQueries({
        queryKey: quoteQueryKeys.list(myBookId).queryKey,
      });
    },
  });
};
