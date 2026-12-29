import type { ResponsePagination } from "@/shared/api";
import { normalizedDate, toDateKey } from "@/shared/lib";

import type { ReadingLogListItemDTO } from "../api";
import type { ReadingLogSummary } from "../model";
import { toReadingLogSummaryViewModel } from "./reading-log.mapper";

/**
 * `meta`를 버리지 않는다 — my-book과 달리 BE 기본 `limit`이 20이라 `hasNextPage`가
 * 필요하다. 모듈 레벨에 둬 참조를 고정한다(인라인 화살표는 렌더마다 새 함수라
 * TanStack Query가 재사용 못 한다).
 */
export const selectReadingLogList = (
  data: ResponsePagination<ReadingLogListItemDTO>,
): ResponsePagination<ReadingLogSummary> => ({
  meta: data.meta,
  items: data.items.map(toReadingLogSummaryViewModel),
});

/** 페이지를 모두 모은 배열용. */
export const selectReadingLogItems = (
  items: ReadingLogListItemDTO[],
): ReadingLogSummary[] => items.map(toReadingLogSummaryViewModel);

/** 기록마다 읽은 날의 키. 캘린더와 같은 방식(`toDateKey`)으로 만들어야 날짜가 어긋나지 않는다. */
export const toReadDateKeys = (
  items: readonly ReadingLogListItemDTO[],
): string[] => items.map(({ date }) => toDateKey(normalizedDate(date)));
