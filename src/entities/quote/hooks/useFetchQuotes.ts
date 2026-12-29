"use client";

import { useQuery } from "@tanstack/react-query";

import type { APIError } from "@/shared/api";

import { quoteQueryKeys, quoteService, type QuoteDTO } from "../api";
import { selectQuoteList } from "../lib";
import type { Quote } from "../model";

/** 책 한 권의 인용구 전부. 서버가 페이지로 나누지 않는다. */
export const useFetchQuotes = (myBookId: number) => {
  const { fetchQuotes } = quoteService;

  return useQuery<QuoteDTO[], APIError, Quote[]>({
    queryKey: quoteQueryKeys.list(myBookId).queryKey,
    queryFn: () => fetchQuotes(myBookId),
    select: selectQuoteList,
    // 서재에 없는 책은 ID가 없어 NaN으로 부른다. 그대로 조회하면 무의미한 400이다.
    enabled: Number.isFinite(myBookId),
  });
};
