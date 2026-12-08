import type { BookDetailDTO, BookSummaryDTO } from "../api";
import type { BookDetail, BookSummary } from "../model";

import {
  formatAuthor,
  formatPubDate,
  formatTotalPage,
  formatTranslator,
  normalizeIdentifier,
} from "./book.formatter";

export const toDetailBookViewModel = (dto: BookDetailDTO): BookDetail => {
  const {
    isbn,
    pubDate,
    authors,
    translators,
    totalPage,
    ...rest
  } = dto;

  return {
    ...rest,
    identifier: normalizeIdentifier(isbn),
    pubDate: formatPubDate(pubDate),
    authors: formatAuthor(authors),
    translators: formatTranslator(translators),
    totalPage: formatTotalPage(totalPage),
  };
};

/**
 * BE가 이미 ISBN-13으로 정규화해 주지만 `normalizeIdentifier`를 한 번 더 거친다.
 * 이 값이 그대로 URL(`/search/:isbn`)과 서재 등록 요청에 실리므로, 체크디지트가
 * 깨진 값이 섞여 들어와도 여기서 `null`로 막는다.
 */
export const toSummaryBookViewModel = (dto: BookSummaryDTO): BookSummary => {
  const { isbn, pubDate, authors, translators, ...rest } = dto;

  return {
    ...rest,
    identifier: dto.identifierType === "ISBN" ? normalizeIdentifier(isbn) : null,
    pubDate: formatPubDate(pubDate),
    authors: formatAuthor(authors),
    translators: formatTranslator(translators),
  };
};
