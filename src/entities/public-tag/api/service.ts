import { apiClient } from "@/shared/api";

import type { PublicTagDTO, PublicTagListParamsDTO } from "./public-tag.dto";

/**
 * `API_ENDPOINTS`에 넣지 않은 이유: 그 상수는 명세와 1:1이라고 선언돼 있는데 이
 * 경로는 명세에 없다. BE가 추가하면 `API_ENDPOINTS.PUBLIC_TAG`로 옮긴다.
 */
const PUBLIC_TAG_ENDPOINT = "/api/public-tag";

export interface PublicTagService {
  fetchPublicTags: (params: PublicTagListParamsDTO) => Promise<PublicTagDTO[]>;
}

export const publicTagService: PublicTagService = {
  fetchPublicTags: async (params) =>
    await apiClient.get<PublicTagDTO[]>(PUBLIC_TAG_ENDPOINT, { params }),
};
