import { DescriptionList } from "@/shared/ui";

import { formatNames } from "../lib/book.formatter";

/**
 * 서지 정보를 그리는 데 필요한 만큼만 받는다. `BookDetail`을 통째로 요구하지
 * 않는 이유는 `entities/my-book`의 `MyBookDetail['book']`도 같은 표를 써야 하기
 * 때문이다 — 두 슬라이스는 서로를 참조할 수 없으므로(골든룰 3), 구조적으로
 * 겹치는 최소 형태만 받아 양쪽이 그대로 넘길 수 있게 한다.
 *
 * `totalPage`가 `string | number`인 것도 같은 이유다. 도서 상세 응답을 매핑한
 * `BookDetail`은 문자열, 서재 항목은 숫자로 들고 있다.
 */
export interface BookInfo {
  authors: string[];
  translators: string[];
  publisher: string | null;
  pubDate: string | null;
  totalPage: string | number | null;
}

/**
 * 책 서지 정보 표. 검색 상세와 서재 상세가 **같은 표**를 쓴다 — 같은 책을 두
 * 경로로 보는데 정보 배치가 다르면 다른 데이터처럼 읽힌다.
 *
 * 역자는 없는 책이 더 많아 있을 때만 행을 만든다. 나머지 항목은 빠지면 "이
 * 책은 그 정보가 없다"는 사실 자체가 정보라 `정보 없음`으로 남긴다.
 */
export function BookInfoTable({ book }: { book: BookInfo }) {
  const translators = formatNames(book.translators);

  return (
    <DescriptionList
      items={[
        { label: "작가", value: formatNames(book.authors) ?? "미상" },
        ...(translators ? [{ label: "역자", value: translators }] : []),
        { label: "출판일", value: book.pubDate ?? "정보 없음" },
        { label: "출판사", value: book.publisher ?? "정보 없음" },
        { label: "책 페이지", value: book.totalPage ?? "정보 없음" },
      ]}
    />
  );
}
