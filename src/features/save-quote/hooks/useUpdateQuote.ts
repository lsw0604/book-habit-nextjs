"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { quoteQueryKeys, type QuoteDTO } from "@/entities/quote";
import type { APIError } from "@/shared/api";

import { saveQuoteService, type RequestUpdateQuoteDTO } from "../api";

interface UpdateQuoteVariables {
  id: number;
  myBookId: number;
  payload: RequestUpdateQuoteDTO;
}

export const useUpdateQuote = () => {
  const { updateQuote } = saveQuoteService;
  const queryClient = useQueryClient();

  return useMutation<QuoteDTO, APIError, UpdateQuoteVariables>({
    mutationFn: ({ id, payload }) => updateQuote(id, payload),
    // 쪽을 바꾸면 순서도 바뀌므로 목록에 끼워 맞추지 않고 다시 불러온다.
    onSuccess: (_response, { myBookId }) => {
      queryClient.invalidateQueries({
        queryKey: quoteQueryKeys.list(myBookId).queryKey,
      });
    },
  });
};
