import { API_ENDPOINTS, apiClient } from "@/shared/api";

export interface DeleteReadingGoalService {
  deleteReadingGoal: (id: number) => Promise<void>;
}

export const deleteReadingGoalService: DeleteReadingGoalService = {
  deleteReadingGoal: async (id) => {
    await apiClient.delete(API_ENDPOINTS.READING_GOAL.BY_ID(id));
  },
};
