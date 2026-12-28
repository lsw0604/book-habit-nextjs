import { MyBookDetailDTO } from "@/entities/my-book";
import { API_ENDPOINTS, apiClient } from "@/shared/api";
import type { RequestUpdateMyBookDTO } from "./update-my-book.dto";

export interface UpdateMyBookService {
  updateMyBook: (
    id: number,
    payload: RequestUpdateMyBookDTO,
  ) => Promise<MyBookDetailDTO>;
}

export const updateMyBookService: UpdateMyBookService = {
  updateMyBook: async (id, payload) => {
    const response = await apiClient.patch<MyBookDetailDTO>(
      API_ENDPOINTS.MY_BOOK.BY_ID(id),
      payload,
    );
    return response;
  },
};
