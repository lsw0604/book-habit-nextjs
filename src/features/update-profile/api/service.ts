import type { UserDTO } from "@/entities/user";
import { API_ENDPOINTS, apiClient } from "@/shared/api";

import type { RequestUpdateProfileDTO } from "./update-profile.dto";

export interface UpdateProfileService {
  updateProfile: (
    id: number,
    payload: RequestUpdateProfileDTO,
  ) => Promise<UserDTO>;
}

export const updateProfileService: UpdateProfileService = {
  updateProfile: async (id, payload) =>
    await apiClient.patch<UserDTO>(API_ENDPOINTS.USER.BY_ID(id), payload),
};
