import type { BookDetailDTO, BookSummaryDTO } from "../api";
import type { BookDetail, BookSummary } from "../model";

/*
 * mapper는 JSON으로 넘어오며 잃은 **타입과 의미를 되살리는 일**만 한다. 사람이 읽을
 * 문자열(날짜 형식·"쪽"·"정보 없음")은 만들지 않는다 — 그건 렌더 시점의
 * `book.formatter.ts` 몫이다. 그래서 이 파일은 formatter를 import하지 않는다.
 */

/**
 * 지금 응답은 뷰모델과 모양이 같아 그대로 통과시킨다. 그래도 함수를 두는 이유는
 * 이곳이 BE 명세 변화를 흡수하는 이음매이기 때문이다 — 응답 필드가 바뀌어도
 * 여기만 고치면 화면은 그대로다.
 */
export const toDetailBookViewModel = (dto: BookDetailDTO): BookDetail => ({
  isbn: dto.isbn,
  title: dto.title,
  authors: dto.authors,
  translators: dto.translators,
  publisher: dto.publisher,
  pubDate: dto.pubDate,
  thumbnail: dto.thumbnail,
  coverImage: dto.coverImage,
  totalPage: dto.totalPage,
  url: dto.url,
});

/**
 * DTO에서 따로 노는 `isbn`·`identifierType`을 판별 유니온으로 묶는다.
 *
 * BE가 `ISBN`이라고 하면서 `isbn`을 비워 보내면 `UNKNOWN`으로 낮춘다. 이 값이
 * 그대로 상세 URL(`/search/:isbn`)과 서재 등록 요청에 실리므로, "ISBN인데 값이
 * 없는" 상태가 화면까지 가면 깨진 링크가 된다.
 */
export const toSummaryBookViewModel = (dto: BookSummaryDTO): BookSummary => {
  const base = {
    title: dto.title,
    authors: dto.authors,
    translators: dto.translators,
    pubDate: dto.pubDate,
    publisher: dto.publisher,
    thumbnail: dto.thumbnail,
  };

  if (dto.identifierType === "ISBN" && dto.isbn) {
    return { ...base, identifierType: "ISBN", isbn: dto.isbn };
  }

  return {
    ...base,
    identifierType: dto.identifierType === "ISSN" ? "ISSN" : "UNKNOWN",
    isbn: null,
  };
};
