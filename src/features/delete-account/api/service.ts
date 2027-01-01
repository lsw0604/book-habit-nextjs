import type { UserDTO } from "@/entities/user";
import { API_ENDPOINTS, apiClient } from "@/shared/api";

export interface DeleteAccountService {
  deleteAccount: (id: number) => Promise<UserDTO>;
}

/** 다른 삭제와 달리 지운 유저를 돌려준다. 응답이 로그인 쿠키도 지운다. */
export const deleteAccountService: DeleteAccountService = {
  deleteAccount: async (id) =>
    await apiClient.delete<UserDTO>(API_ENDPOINTS.USER.BY_ID(id)),
};
