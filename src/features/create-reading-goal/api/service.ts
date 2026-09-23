import type { ReadingGoalDTO } from "@/entities/reading-goal";
import { API_ENDPOINTS, apiClient } from "@/shared/api";

import type { RequestCreateReadingGoalDTO } from "./create-reading-goal.dto";

export interface CreateReadingGoalService {
  createReadingGoal: (
    payload: RequestCreateReadingGoalDTO,
  ) => Promise<ReadingGoalDTO>;
}

export const createReadingGoalService: CreateReadingGoalService = {
  createReadingGoal: async (payload) =>
    await apiClient.post<ReadingGoalDTO>(
      API_ENDPOINTS.READING_GOAL.ROOT,
      payload,
    ),
};
