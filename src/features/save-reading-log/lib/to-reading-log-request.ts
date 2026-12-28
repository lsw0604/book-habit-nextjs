import { toDateKey } from "@/shared/lib";

import type {
  RequestCreateReadingLogDTO,
  RequestUpdateReadingLogDTO,
} from "../api";
import type { SaveReadingLogFormValues } from "../model";
import { resolveReadingPeriod } from "./resolve-reading-period";

const toCommonFields = (values: SaveReadingLogFormValues) => {
  const { startTime, endTime } = resolveReadingPeriod(values);

  return {
    startPage: values.startPage,
    endPage: values.endPage,
    startTime: startTime.toISOString(),
    endTime: endTime.toISOString(),
    date: toDateKey(values.date),
  };
};

export const toCreateReadingLogRequest = (
  myBookId: number,
  values: SaveReadingLogFormValues,
): RequestCreateReadingLogDTO => ({
  myBookId,
  ...toCommonFields(values),
  ...(values.memo ? { memo: values.memo } : {}),
});

export const toUpdateReadingLogRequest = (
  values: SaveReadingLogFormValues,
): RequestUpdateReadingLogDTO => ({
  ...toCommonFields(values),
  // 비웠을 때 필드를 빼면 서버가 "바꾸지 않음"으로 읽어 기존 메모가 남는다.
  memo: values.memo,
});
