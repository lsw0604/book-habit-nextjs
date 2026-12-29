import type { Quote } from "@/entities/quote";

import type { SaveQuoteFormInput } from "../model";

/** 방금 읽은 쪽의 문장을 옮기는 일이 많다. 아직 읽지 않은 책이면 비워 둔다. */
export const getNewQuoteInput = ({
  currentPage,
}: {
  currentPage: number;
}): SaveQuoteFormInput => ({
  content: "",
  page: currentPage > 0 ? String(currentPage) : "",
});

export const getEditQuoteInput = ({
  content,
  page,
}: Quote): SaveQuoteFormInput => ({ content, page: String(page) });
