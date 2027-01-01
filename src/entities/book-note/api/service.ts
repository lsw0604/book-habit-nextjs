import { API_ENDPOINTS, apiClient } from "@/shared/api";

import type {
  BookNoteDTO,
  BookNoteTemplateDTO,
  CustomBookNoteTemplateDTO,
} from "./book-note.dto";

export interface BookNoteService {
  fetchBookNoteTemplates: () => Promise<BookNoteTemplateDTO[]>;
  /** 내가 만든 기록법. 만든 순서이고 지운 것은 없다. */
  fetchCustomBookNoteTemplates: () => Promise<CustomBookNoteTemplateDTO[]>;
  /** 아직 쓰지 않았으면 404가 아니라 `null`이다. */
  fetchBookNote: (myBookId: number) => Promise<BookNoteDTO | null>;
}

export const bookNoteService: BookNoteService = {
  fetchBookNoteTemplates: async () =>
    await apiClient.get<BookNoteTemplateDTO[]>(
      API_ENDPOINTS.BOOK_NOTE.TEMPLATES,
    ),
  fetchCustomBookNoteTemplates: async () =>
    await apiClient.get<CustomBookNoteTemplateDTO[]>(
      API_ENDPOINTS.BOOK_NOTE.CUSTOM_TEMPLATES,
    ),
  fetchBookNote: async (myBookId) =>
    await apiClient.get<BookNoteDTO | null>(
      API_ENDPOINTS.BOOK_NOTE.BY_MY_BOOK_ID(myBookId),
    ),
};
