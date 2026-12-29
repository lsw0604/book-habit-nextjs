import { API_ENDPOINTS, apiClient } from "@/shared/api";

export interface LogoutService {
  logout: () => Promise<void>;
}

/**
 * 세션이 있어야 하는 요청이라 `apiClient`를 쓴다. 토큰이 만료됐으면 인터셉터가 갱신한 뒤
 * 다시 보낸다. 쿠키가 HttpOnly라 화면에서는 지울 수 없고, 이 요청의 응답이 지운다.
 */
export const logoutService: LogoutService = {
  logout: async () => {
    await apiClient.post(API_ENDPOINTS.AUTH.LOGOUT);
  },
};
