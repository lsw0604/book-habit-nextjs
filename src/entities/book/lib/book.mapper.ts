import type { BookDetailDTO, BookSummaryDTO } from "../api";
import type { BookDetail, BookSummary } from "../model";

import {
  formatPubDate,
  formatTotalPage,
  normalizeIdentifier,
} from "./book.formatter";

/**
 * `authors`·`translators`는 배열 그대로 통과시킨다(`...rest`).
 *
 * 여기서 문자열로 뭉개면 되돌릴 수 없어서, 공간이 넉넉한 상세 화면과 한 줄짜리
 * 리스트 로우가 같은 값을 받게 된다. 실제로 그래서 상세 페이지에서 저자가
 * "김영하 외 2명"으로 잘려 나머지 이름을 볼 방법이 없었다. 어떻게 줄일지는
 * 공간을 아는 렌더 시점이 정한다(`shared/lib`의 `formatNames`·`formatNamesShort`).
 */
export const toDetailBookViewModel = (dto: BookDetailDTO): BookDetail => {
  const { isbn, pubDate, totalPage, ...rest } = dto;

  return {
    ...rest,
    identifier: normalizeIdentifier(isbn),
    pubDate: formatPubDate(pubDate),
    totalPage: formatTotalPage(totalPage),
  };
};

/**
 * BE가 이미 ISBN-13으로 정규화해 주지만 `normalizeIdentifier`를 한 번 더 거친다.
 * 이 값이 그대로 URL(`/search/:isbn`)과 서재 등록 요청에 실리므로, 체크디지트가
 * 깨진 값이 섞여 들어와도 여기서 `null`로 막는다.
 */
export const toSummaryBookViewModel = (dto: BookSummaryDTO): BookSummary => {
  const { isbn, pubDate, ...rest } = dto;

  return {
    ...rest,
    identifier: dto.identifierType === "ISBN" ? normalizeIdentifier(isbn) : null,
    pubDate: formatPubDate(pubDate),
  };
};
