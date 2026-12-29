/**
 * `GET /api/quote` 목록 아이템이자 저장 응답(`QuoteResponseDto`).
 *
 * 독서 기록과의 연결(`readingLogId`·`readingLogDate`)도 오지만 화면에서 다루지 않아
 * 적지 않는다. 쓰기 시작하면 기록을 고치거나 지울 때 인용구 목록도 갱신해야 한다.
 */
export interface QuoteDTO {
  id: number;
  myBookId: number;
  page: number;
  content: string;
  createdAt: string;
}
