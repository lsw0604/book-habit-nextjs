/**
 * 도서 상세. 값은 **도메인 값** 그대로다 — 날짜는 `YYYY-MM-DD` 원본, 쪽수는 숫자,
 * 없으면 `null`. 사람이 읽을 문자열로 바꾸는 일은 렌더 시점의 formatter가 한다
 * (`lib/book.formatter.ts`). 매퍼에서 문구를 구워 넣으면 "값이 없다"는 사실이
 * "알 수 없음" 같은 글자 속에 묻혀, 화면마다 다르게 처리할 수 없게 된다.
 */
export interface BookDetail {
  /** BE가 정규화한 ISBN-13. 상세 조회 경로가 ISBN만 받으므로 항상 있다. */
  isbn: string;
  title: string;
  authors: string[];
  translators: string[];
  publisher: string | null;
  /** `YYYY-MM-DD`. */
  pubDate: string | null;
  thumbnail: string | null;
  coverImage: string | null;
  totalPage: number | null;
  /** YES24 상품 링크. 있으면 "정보 제공: YES24" 출처와 함께 보여야 한다(`BookDetailDTO.url`). */
  url: string | null;
}

/**
 * 최근 본 책. 상세 화면에 들어간 이력을 로컬에 남겨 검색 전 화면에서 다시 꺼낸다.
 *
 * `BookSummary`를 통째로 저장하지 않고 `BookCard`가 그리는 데 필요한 만큼만 담는다.
 * localStorage에 남는 값이라, 검색 응답 모양이 바뀌어도 저장된 값이 덜 흔들린다.
 * 최신순 정렬은 배열 순서가 대신하므로 타임스탬프도 두지 않는다.
 */
export interface RecentBook {
  /** 상세로 갈 수 있는 ISBN 도서만 기록된다. */
  isbn: string;
  title: string;
  authors: string[];
  publisher: string | null;
  /** `YYYY-MM-DD`. */
  pubDate: string | null;
  thumbnail: string | null;
}

interface BookSummaryBase {
  title: string;
  authors: string[];
  translators: string[];
  /** `YYYY-MM-DD`. */
  pubDate: string | null;
  publisher: string | null;
  thumbnail: string | null;
}

/**
 * 검색 결과 한 건.
 *
 * `isbn`과 `identifierType`을 판별 유니온으로 묶는다. DTO에서는 두 필드가 따로
 * 놀아서 "ISBN인데 `isbn`이 없음" 같은 상태가 타입상 가능하다. 여기서는
 * `identifierType === "ISBN"`을 확인하면 `isbn`이 `string`으로 좁혀지고, 그 한 줄이
 * 곧 "상세로 갈 수 있고 서재에 담을 수 있다"는 규칙이다.
 *
 * ISSN(잡지)과 UNKNOWN(판별 불가)을 나눠 두는 이유는 사용자에게 보여줄 사유가
 * 다르기 때문이다.
 */
export type BookSummary = BookSummaryBase &
  (
    | { identifierType: "ISBN"; isbn: string }
    | { identifierType: "ISSN" | "UNKNOWN"; isbn: null }
  );
