"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { quoteQueryKeys, type QuoteDTO } from "@/entities/quote";
import type { APIError } from "@/shared/api";

import { saveQuoteService, type RequestCreateQuoteDTO } from "../api";

export const useCreateQuote = () => {
  const { createQuote } = saveQuoteService;
  const queryClient = useQueryClient();

  return useMutation<QuoteDTO, APIError, RequestCreateQuoteDTO>({
    mutationFn: (payload) => createQuote(payload),
    onSuccess: (_response, { myBookId }) => {
      queryClient.invalidateQueries({
        queryKey: quoteQueryKeys.list(myBookId).queryKey,
      });
    },
  });
};
