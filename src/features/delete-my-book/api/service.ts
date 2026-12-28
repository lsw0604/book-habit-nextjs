import { API_ENDPOINTS, apiClient } from "@/shared/api";

export interface DeleteMyBookService {
  deleteMyBook: (myBookId: number) => Promise<void>;
}

export const deleteMyBookService: DeleteMyBookService = {
  deleteMyBook: async (myBookId) => {
    await apiClient.delete(`${API_ENDPOINTS.MY_BOOK.ROOT}/${myBookId}`);
  },
};
