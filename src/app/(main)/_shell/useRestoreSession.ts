"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

import { userQueryKeys, userService } from "@/entities/user";
import { API_ENDPOINTS, authClient } from "@/shared/api";

/**
 * 토큰이 만료된 채 페이지를 열었을 때 세션을 되살린다.
 *
 * 서버는 토큰을 갱신할 수 없어 이 경우 세션 없이 화면을 내려보낸다. 화면들은 요청을
 * 보내지 않는 `useCachedSession`으로 로그인 여부를 보므로, 아무도 묻지 않으면 새로고침할
 * 때까지 로그아웃으로 보인다.
 *
 * 갱신을 인터셉터에 맡기지 않고 직접 요청한다. 인터셉터는 갱신에 실패하면 세션 만료로
 * 처리해 로그인 화면으로 보내는데, 여기는 로그인하지 않아도 볼 수 있는 화면이기도 하다.
 * 실패하면 비로그인 상태로 둔다. 로그인이 필요한 조회가 있으면 그쪽이 만료를 처리한다.
 */
export const useRestoreSession = (needsRestore: boolean) => {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!needsRestore) return;

    // prefetchQuery는 실패해도 throw하지 않고, 같은 키의 요청이 이미 나가 있으면 합쳐진다.
    void queryClient.prefetchQuery({
      queryKey: userQueryKeys.me.queryKey,
      queryFn: async () => {
        await authClient.post<void>(API_ENDPOINTS.AUTH.REFRESH);
        return userService.me();
      },
      retry: false,
    });
  }, [needsRestore, queryClient]);
};
