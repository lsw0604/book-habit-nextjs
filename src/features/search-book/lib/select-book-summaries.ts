import type { InfiniteData } from "@tanstack/react-query";

import { toSummaryBookViewModel, type BookSummary } from "@/entities/book";

import type { SearchBookDTO } from "../api";

/**
 * 무한 스크롤로 누적된 페이지를 화면용 목록 하나로 편다.
 *
 * ## 모듈 레벨에 두는 이유
 *
 * 인라인 화살표는 렌더마다 새 함수가 되어 TanStack Query가 이전 결과를 재사용하지
 * 못하고, 데이터가 그대로여도 누적된 검색 결과 전체를 다시 변환한다.
 *
 * ## ISBN 중복을 걷어내는 이유
 *
 * 같은 책이 두 번 실리면 React key가 충돌하고, 그보다 먼저 **사용자가 같은 책을
 * 두 번 본다.** 카카오 검색은 페이지 경계에서 같은 책을 다시 준다 — `accuracy`
 * 정렬은 순위가 고정이 아니라, 다음 페이지를 받을 때 앞 페이지의 항목이 밀려 들어올
 * 수 있다. BE가 ISBN을 13자리로 정규화해 주므로 문자열 비교만으로 같은 책을 가린다.
 *
 * ISBN이 없는 항목(ISSN·UNKNOWN)은 걸러내지 않는다. ISBN이 없다는 것이 같은 책이라는
 * 뜻은 아니므로, 지웠다가는 멀쩡한 검색 결과가 사라진다(호출부가 index를 섞어 key를 만든다).
 */
export const selectBookSummaries = (
  data: InfiniteData<SearchBookDTO>,
): BookSummary[] => {
  const seen = new Set<string>();
  const books: BookSummary[] = [];

  for (const page of data.pages) {
    for (const item of page.items) {
      const book = toSummaryBookViewModel(item);

      if (book.isbn) {
        if (seen.has(book.isbn)) continue;
        seen.add(book.isbn);
      }

      books.push(book);
    }
  }

  return books;
};
