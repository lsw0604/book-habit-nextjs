import type { CustomBookNoteTemplateDTO } from "@/entities/book-note";
import { API_ENDPOINTS, apiClient } from "@/shared/api";

import type {
  RequestCreateBookNoteTemplateDTO,
  RequestUpdateBookNoteTemplateDTO,
} from "./save-book-note-template.dto";

export interface SaveBookNoteTemplateService {
  createBookNoteTemplate: (
    payload: RequestCreateBookNoteTemplateDTO,
  ) => Promise<CustomBookNoteTemplateDTO>;
  updateBookNoteTemplate: (
    id: number,
    payload: RequestUpdateBookNoteTemplateDTO,
  ) => Promise<CustomBookNoteTemplateDTO>;
}

export const saveBookNoteTemplateService: SaveBookNoteTemplateService = {
  createBookNoteTemplate: async (payload) =>
    await apiClient.post<CustomBookNoteTemplateDTO>(
      API_ENDPOINTS.BOOK_NOTE.CUSTOM_TEMPLATES,
      payload,
    ),
  updateBookNoteTemplate: async (id, payload) =>
    await apiClient.put<CustomBookNoteTemplateDTO>(
      API_ENDPOINTS.BOOK_NOTE.CUSTOM_TEMPLATE_BY_ID(id),
      payload,
    ),
};
