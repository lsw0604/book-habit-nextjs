import type { QuoteDTO } from "@/entities/quote";
import { API_ENDPOINTS, apiClient } from "@/shared/api";

import type {
  RequestCreateQuoteDTO,
  RequestUpdateQuoteDTO,
} from "./save-quote.dto";

export interface SaveQuoteService {
  createQuote: (payload: RequestCreateQuoteDTO) => Promise<QuoteDTO>;
  updateQuote: (
    id: number,
    payload: RequestUpdateQuoteDTO,
  ) => Promise<QuoteDTO>;
}

export const saveQuoteService: SaveQuoteService = {
  createQuote: async (payload) =>
    await apiClient.post<QuoteDTO>(API_ENDPOINTS.QUOTE.ROOT, payload),
  updateQuote: async (id, payload) =>
    await apiClient.patch<QuoteDTO>(API_ENDPOINTS.QUOTE.BY_ID(id), payload),
};
