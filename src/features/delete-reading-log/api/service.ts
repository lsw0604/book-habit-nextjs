import { API_ENDPOINTS, apiClient } from "@/shared/api";

export interface DeleteReadingLogService {
  deleteReadingLog: (id: number) => Promise<void>;
}

export const deleteReadingLogService: DeleteReadingLogService = {
  deleteReadingLog: async (id) => {
    await apiClient.delete(API_ENDPOINTS.READING_LOG.BY_ID(id));
  },
};
