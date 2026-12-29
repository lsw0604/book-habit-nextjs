import { API_ENDPOINTS, apiClient } from "@/shared/api";

import type { QuoteDTO } from "./quote.dto";

export interface QuoteService {
  fetchQuotes: (myBookId: number) => Promise<QuoteDTO[]>;
}

export const quoteService: QuoteService = {
  fetchQuotes: async (myBookId) =>
    await apiClient.get<QuoteDTO[]>(API_ENDPOINTS.QUOTE.ROOT, {
      params: { myBookId },
    }),
};
