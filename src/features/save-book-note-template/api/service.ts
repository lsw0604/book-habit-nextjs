import type { CustomBookNoteTemplateDTO } from "@/entities/book-note";
import { API_ENDPOINTS, apiClient } from "@/shared/api";

import type { RequestCreateBookNoteTemplateDTO } from "./save-book-note-template.dto";

export interface SaveBookNoteTemplateService {
  createBookNoteTemplate: (
    payload: RequestCreateBookNoteTemplateDTO,
  ) => Promise<CustomBookNoteTemplateDTO>;
}

export const saveBookNoteTemplateService: SaveBookNoteTemplateService = {
  createBookNoteTemplate: async (payload) =>
    await apiClient.post<CustomBookNoteTemplateDTO>(
      API_ENDPOINTS.BOOK_NOTE.CUSTOM_TEMPLATES,
      payload,
    ),
};
