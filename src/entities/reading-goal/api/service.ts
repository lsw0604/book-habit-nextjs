import { API_ENDPOINTS, apiClient } from "@/shared/api";

import type {
  ReadingGoalDTO,
  ReadingGoalListParamsDTO,
} from "./reading-goal.dto";

export interface ReadingGoalService {
  fetchReadingGoals: (
    params: ReadingGoalListParamsDTO,
  ) => Promise<ReadingGoalDTO[]>;
  fetchReadingGoalDetail: (id: number) => Promise<ReadingGoalDTO>;
}

export const readingGoalService: ReadingGoalService = {
  fetchReadingGoals: async (params) =>
    await apiClient.get<ReadingGoalDTO[]>(API_ENDPOINTS.READING_GOAL.ROOT, {
      params,
    }),
  fetchReadingGoalDetail: async (id) =>
    await apiClient.get<ReadingGoalDTO>(API_ENDPOINTS.READING_GOAL.BY_ID(id)),
};
