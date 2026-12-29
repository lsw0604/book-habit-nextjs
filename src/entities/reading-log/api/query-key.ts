import { createQueryKeys } from "@lukemorales/query-key-factory";

import type {
  ReadingLogListParamsDTO,
  ReadingLogPagesParamsDTO,
} from "./reading-log.dto";

export const readingLogQueryKeys = createQueryKeys("reading-log", {
  /**
   * `all`(페이지를 모두 모은 것)과 `streak`(연속 기록)은 `list`와 캐시 모양이 달라 키를
   * 나눈다. 그래도 `list` 아래에 두어 `list._def`를 무효화하면 함께 갱신된다.
   */
  list: (params: ReadingLogListParamsDTO) => ({
    queryKey: [params],
    contextQueries: { all: null, streak: null },
  }),
  /** 이어 불러온 목록. `list`와 캐시 모양이 달라 키를 나눈다. */
  infiniteList: (params: ReadingLogPagesParamsDTO) => ({
    queryKey: [params],
  }),
  detail: (id: number) => ({
    queryKey: [id],
  }),
});
