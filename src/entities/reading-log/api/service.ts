import { API_ENDPOINTS, apiClient } from "@/shared/api";
import type { ResponsePagination } from "@/shared/api";

import type {
  ReadingLogDetailDTO,
  ReadingLogListItemDTO,
  ReadingLogListParamsDTO,
  ReadingLogRangeParamsDTO,
} from "./reading-log.dto";

/** BE가 한 번에 주는 최대 개수. */
const MAX_PAGE_SIZE = 100;

export interface ReadingLogService {
  fetchReadingLogs: (
    params: ReadingLogListParamsDTO,
  ) => Promise<ResponsePagination<ReadingLogListItemDTO>>;
  /**
   * 페이지를 끝까지 이어 불러 하나로 합친다.
   *
   * @param isEnough 지금까지 모은 것으로 충분하면 `true`. 남은 페이지를 부르지 않는다.
   */
  fetchAllReadingLogs: (
    params: ReadingLogRangeParamsDTO,
    isEnough?: (items: readonly ReadingLogListItemDTO[]) => boolean,
  ) => Promise<ReadingLogListItemDTO[]>;
  fetchReadingLogDetail: (id: number) => Promise<ReadingLogDetailDTO>;
}

export const readingLogService: ReadingLogService = {
  fetchReadingLogs: async (params) =>
    await apiClient.get<ResponsePagination<ReadingLogListItemDTO>>(
      API_ENDPOINTS.READING_LOG.ROOT,
      { params },
    ),
  fetchAllReadingLogs: async (params, isEnough = () => false) => {
    const items: ReadingLogListItemDTO[] = [];

    for (let page = 1; ; page += 1) {
      const response = await readingLogService.fetchReadingLogs({
        ...params,
        page,
        limit: MAX_PAGE_SIZE,
      });
      items.push(...response.items);

      if (!response.meta.hasNextPage || isEnough(items)) return items;
    }
  },
  fetchReadingLogDetail: async (id) =>
    await apiClient.get<ReadingLogDetailDTO>(
      API_ENDPOINTS.READING_LOG.BY_ID(id),
    ),
};
