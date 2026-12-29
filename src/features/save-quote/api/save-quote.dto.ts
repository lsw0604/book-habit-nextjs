/** `POST /api/quote` 바디(`CreateQuoteDto`). */
export interface RequestCreateQuoteDTO {
  myBookId: number;
  page: number;
  content: string;
}

/**
 * `PATCH /api/quote/{id}` 바디(`UpdateQuoteDto`). 책은 바꿀 수 없다.
 * `readingLogId`를 보내지 않으므로 독서 기록과의 연결은 있던 그대로 남는다.
 */
export type RequestUpdateQuoteDTO = Omit<RequestCreateQuoteDTO, "myBookId">;
