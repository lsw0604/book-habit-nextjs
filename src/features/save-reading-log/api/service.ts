import type { ReadingLogDetailDTO } from "@/entities/reading-log";
import { API_ENDPOINTS, apiClient } from "@/shared/api";

import type {
  RequestCreateReadingLogDTO,
  RequestUpdateReadingLogDTO,
} from "./save-reading-log.dto";

export interface SaveReadingLogService {
  createReadingLog: (
    payload: RequestCreateReadingLogDTO,
  ) => Promise<ReadingLogDetailDTO>;
  updateReadingLog: (
    id: number,
    payload: RequestUpdateReadingLogDTO,
  ) => Promise<ReadingLogDetailDTO>;
}

export const saveReadingLogService: SaveReadingLogService = {
  createReadingLog: async (payload) =>
    await apiClient.post<ReadingLogDetailDTO>(
      API_ENDPOINTS.READING_LOG.ROOT,
      payload,
    ),
  updateReadingLog: async (id, payload) =>
    await apiClient.patch<ReadingLogDetailDTO>(
      API_ENDPOINTS.READING_LOG.BY_ID(id),
      payload,
    ),
};
