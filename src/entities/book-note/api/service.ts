import { API_ENDPOINTS, apiClient } from "@/shared/api";

import type { BookNoteDTO, BookNoteTemplateDTO } from "./book-note.dto";

export interface BookNoteService {
  fetchBookNoteTemplates: () => Promise<BookNoteTemplateDTO[]>;
  /** 아직 쓰지 않았으면 404가 아니라 `null`이다. */
  fetchBookNote: (myBookId: number) => Promise<BookNoteDTO | null>;
}

export const bookNoteService: BookNoteService = {
  fetchBookNoteTemplates: async () =>
    await apiClient.get<BookNoteTemplateDTO[]>(
      API_ENDPOINTS.BOOK_NOTE.TEMPLATES,
    ),
  fetchBookNote: async (myBookId) =>
    await apiClient.get<BookNoteDTO | null>(
      API_ENDPOINTS.BOOK_NOTE.BY_MY_BOOK_ID(myBookId),
    ),
};
