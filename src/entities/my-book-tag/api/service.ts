import { API_ENDPOINTS, apiClient } from "@/shared/api";

import type { MyBookTagDTO } from "./my-book-tag.dto";

export interface MyBookTagService {
  fetchMyBookTags: (myBookId: number) => Promise<MyBookTagDTO[]>;
}

export const myBookTagService: MyBookTagService = {
  fetchMyBookTags: async (myBookId) =>
    await apiClient.get<MyBookTagDTO[]>(API_ENDPOINTS.MY_BOOK_TAG.ROOT, {
      params: { myBookId },
    }),
};
