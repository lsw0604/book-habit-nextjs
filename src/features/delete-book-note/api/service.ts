import { API_ENDPOINTS, apiClient } from "@/shared/api";

export interface DeleteBookNoteService {
  deleteBookNote: (myBookId: number) => Promise<void>;
}

export const deleteBookNoteService: DeleteBookNoteService = {
  deleteBookNote: async (myBookId) => {
    await apiClient.delete(API_ENDPOINTS.BOOK_NOTE.BY_MY_BOOK_ID(myBookId));
  },
};
