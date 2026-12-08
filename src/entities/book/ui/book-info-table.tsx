import { DescriptionList } from "@/shared/ui";

import {
  formatNames,
  formatPubDate,
  formatTotalPage,
} from "../lib/book.formatter";

/**
 * 이 표의 계약. `BookOverviewInfo`의 일부라 내부용이다(`ui/index.ts`가 공개하지 않는다).
 *
 * 값은 표시 문자열이 아니라 **도메인 값**으로 받는다. 단위("쪽")·날짜 형식·대체
 * 문구("정보 없음")는 이 표가 붙인다 — 넘기는 쪽이 문구를 정하면 같은 표가 들어온
 * 경로마다 다른 글자를 그린다(실제로 "알 수 없음"/"정보 없음"이 갈렸었다).
 */
export interface BookInfo {
  authors: string[];
  translators: string[];
  publisher: string | null;
  /** `YYYY-MM-DD`. */
  pubDate: string | null;
  totalPage: number | null;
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
        { label: "출판일", value: formatPubDate(book.pubDate) ?? "정보 없음" },
        { label: "출판사", value: book.publisher ?? "정보 없음" },
        {
          label: "책 페이지",
          value: formatTotalPage(book.totalPage) ?? "정보 없음",
        },
      ]}
    />
  );
}
