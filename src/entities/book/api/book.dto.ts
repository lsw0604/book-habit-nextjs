/**
 * `GET /api/books/detail/{isbn}`(`BookDetailResponseDto`).
 *
 * DB에 있으면 그 값을, 없으면 외부 API에서 조회해 돌려준다. 조회만 하고 저장하지
 * 않는다(Book은 서재 등록 때만 저장된다).
 */
export interface BookDetailDTO {
  /** ISBN-13. */
  isbn: string;
  title: string;
  authors: string[];
  translators: string[];
  publisher: string | null;
  /** YYYY-MM-DD */
  pubDate: string | null;
  /** 작은 표지(최대 120×174). 목록·기록처럼 작은 표지를 보여 주는 곳에 쓴다. */
  thumbnail: string | null;
  /** 큰 표지(원본, 가로 약 450px 전후로 책마다 다름). 상세 화면 표지에 쓴다. */
  coverImage: string | null;
  /**
   * YES24 상품 상세 링크. YES24에 없는 책이면 `null`.
   * `totalPage`가 YES24에서 온 값일 수 있어서, **이 값이 있으면 화면에
   * "정보 제공: YES24" 출처와 이 링크를 함께 표시해야 한다**(YES24 Open API 약관 제6조).
   */
  url: string | null;
  totalPage: number | null;
}

/** `KakaoBookItemDto`의 식별자 종류. ISSN은 잡지 등 정기간행물, UNKNOWN은 판별 불가다. */
export type BookIdentifierTypeDTO = "ISBN" | "ISSN" | "UNKNOWN";

/**
 * `GET /api/books?query=` 응답 아이템(`KakaoBookItemDto`).
 *
 * Book 레코드가 아니라 일회성 후보 목록이다. ISSN·판별 불가 항목도 걸러지지 않고
 * `identifierType`으로 표시돼 내려온다.
 */
export interface BookSummaryDTO {
  /**
   * BE가 정규화한 ISBN-13. 서재 등록과 도서 상세(`/search/:isbn`)에 쓴다.
   * **ISBN 도서가 아니면 `null`**이고, 그런 책은 서재에 담을 수 없다.
   */
  isbn: string | null;
  identifierType: BookIdentifierTypeDTO;
  title: string;
  authors: string[];
  translators: string[];
  /** YYYY-MM-DD */
  pubDate: string | null;
  publisher: string | null;
  /** 작은 표지(최대 120×174). */
  thumbnail: string | null;
}
