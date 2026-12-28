import type { MyBookTagDTO } from "@/entities/my-book-tag";
import { API_ENDPOINTS, apiClient } from "@/shared/api";

import type { RequestCreateMyBookTagDTO } from "./manage-my-book-tag.dto";

export interface ManageMyBookTagService {
  createMyBookTag: (payload: RequestCreateMyBookTagDTO) => Promise<MyBookTagDTO>;
  /** `id`는 태그가 아니라 서재 항목–태그 연결의 ID(`MyBookTag.id`)다. */
  deleteMyBookTag: (id: number) => Promise<void>;
}

export const manageMyBookTagService: ManageMyBookTagService = {
  createMyBookTag: async (payload) =>
    await apiClient.post<MyBookTagDTO>(API_ENDPOINTS.MY_BOOK_TAG.ROOT, payload),
  deleteMyBookTag: async (id) =>
    await apiClient.delete(API_ENDPOINTS.MY_BOOK_TAG.BY_ID(id)),
};
