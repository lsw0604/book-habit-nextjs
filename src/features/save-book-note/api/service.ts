import type { BookNoteDTO } from "@/entities/book-note";
import { API_ENDPOINTS, apiClient } from "@/shared/api";

import type { RequestSaveBookNoteDTO } from "./save-book-note.dto";

export interface SaveBookNoteService {
  saveBookNote: (
    myBookId: number,
    payload: RequestSaveBookNoteDTO,
  ) => Promise<BookNoteDTO>;
}

export const saveBookNoteService: SaveBookNoteService = {
  saveBookNote: async (myBookId, payload) =>
    await apiClient.put<BookNoteDTO>(
      API_ENDPOINTS.BOOK_NOTE.BY_MY_BOOK_ID(myBookId),
      payload,
    ),
};
