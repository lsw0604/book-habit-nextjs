import { API_ENDPOINTS, apiClient } from "@/shared/api";

import type { PublicTagDTO, PublicTagListParamsDTO } from "./public-tag.dto";

export interface PublicTagService {
  fetchPublicTags: (params: PublicTagListParamsDTO) => Promise<PublicTagDTO[]>;
}

export const publicTagService: PublicTagService = {
  fetchPublicTags: async (params) =>
    await apiClient.get<PublicTagDTO[]>(API_ENDPOINTS.PUBLIC_TAG.ROOT, {
      params,
    }),
};
