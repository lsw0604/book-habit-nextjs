import type { QuoteDTO } from "../api";
import type { Quote } from "../model";

const toQuoteViewModel = ({
  id,
  myBookId,
  page,
  content,
}: QuoteDTO): Quote => ({
  id,
  myBookId,
  page,
  content,
});

/** 서버가 쪽 순서(같은 쪽이면 남긴 순서)로 준다. 다시 정렬하지 않는다. */
export const selectQuoteList = (quotes: QuoteDTO[]): Quote[] =>
  quotes.map(toQuoteViewModel);
