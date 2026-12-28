import { createQueryKeys } from "@lukemorales/query-key-factory";

import type {
  ReadingLogListParamsDTO,
  ReadingLogPagesParamsDTO,
} from "./reading-log.dto";

export const readingLogQueryKeys = createQueryKeys("reading-log", {
  list: (params: ReadingLogListParamsDTO) => ({
    queryKey: [params],
  }),
  /** 이어 불러온 목록. `list`와 캐시 모양이 달라 키를 나눈다. */
  infiniteList: (params: ReadingLogPagesParamsDTO) => ({
    queryKey: [params],
  }),
  detail: (id: number) => ({
    queryKey: [id],
  }),
});
