import type { InfiniteData } from "@tanstack/react-query";

import type { ResponsePagination } from "@/shared/api";

import type { ReadingLogListItemDTO } from "../api";
import type { ReadingLogPages } from "../model";
import { toReadingLogSummaryViewModel } from "./reading-log.mapper";

/** 이어서 불러온 페이지를 한 목록으로 합친다. 모듈 레벨에 둬 참조를 고정한다. */
export const selectReadingLogPages = (
  data: InfiniteData<ResponsePagination<ReadingLogListItemDTO>>,
): ReadingLogPages => ({
  items: data.pages.flatMap(({ items }) =>
    items.map(toReadingLogSummaryViewModel),
  ),
  totalCount: data.pages.at(-1)?.meta.totalCount ?? 0,
});
