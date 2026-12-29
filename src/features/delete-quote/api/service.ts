import { API_ENDPOINTS, apiClient } from "@/shared/api";

export interface DeleteQuoteService {
  deleteQuote: (id: number) => Promise<void>;
}

export const deleteQuoteService: DeleteQuoteService = {
  deleteQuote: async (id) => {
    await apiClient.delete(API_ENDPOINTS.QUOTE.BY_ID(id));
  },
};
