import type { ReadingGoalDTO } from "@/entities/reading-goal";
import { API_ENDPOINTS, apiClient } from "@/shared/api";

import type { RequestUpdateReadingGoalDTO } from "./update-reading-goal.dto";

export interface UpdateReadingGoalService {
  updateReadingGoal: (
    id: number,
    payload: RequestUpdateReadingGoalDTO,
  ) => Promise<ReadingGoalDTO>;
}

export const updateReadingGoalService: UpdateReadingGoalService = {
  updateReadingGoal: async (id, payload) =>
    await apiClient.patch<ReadingGoalDTO>(
      API_ENDPOINTS.READING_GOAL.BY_ID(id),
      payload,
    ),
};
