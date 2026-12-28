/** `POST /api/reading-log` 바디(`CreateReadingLogDto`). */
export interface RequestCreateReadingLogDTO {
  myBookId: number;
  startPage: number;
  endPage: number;
  /** ISO 일시. 독서 시간은 서버가 두 시각에서 계산하므로 따로 보내지 않는다. */
  startTime: string;
  endTime: string;
  /** `YYYY-MM-DD`. 자정 ISO 일시로 보내면 시간대 해석에 따라 하루가 밀린다. */
  date: string;
  memo?: string;
}

/** `PATCH /api/reading-log/{id}` 바디(`UpdateReadingLogDto`). 책은 바꿀 수 없다. */
export type RequestUpdateReadingLogDTO = Partial<
  Omit<RequestCreateReadingLogDTO, "myBookId">
>;
