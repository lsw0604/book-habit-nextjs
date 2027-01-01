import { API_ENDPOINTS, apiClient } from "@/shared/api";

export interface DeleteBookNoteTemplateService {
  deleteBookNoteTemplate: (id: number) => Promise<void>;
}

export const deleteBookNoteTemplateService: DeleteBookNoteTemplateService = {
  deleteBookNoteTemplate: async (id) =>
    await apiClient.delete<void>(
      API_ENDPOINTS.BOOK_NOTE.CUSTOM_TEMPLATE_BY_ID(id),
    ),
};
