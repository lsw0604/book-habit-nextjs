import { API_ENDPOINTS, apiClient } from "@/shared/api";

import type { TagDTO, TagListParamsDTO } from "./tag.dto";

export interface TagService {
  fetchTags: (params: TagListParamsDTO) => Promise<TagDTO[]>;
}

export const tagService: TagService = {
  fetchTags: async (params) =>
    await apiClient.get<TagDTO[]>(API_ENDPOINTS.TAG.ROOT, { params }),
};
