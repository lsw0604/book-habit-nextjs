"use client";

import { useQueryClient } from "@tanstack/react-query";

import { LOGOUT_MUTATION_KEY } from "./useLogout";

/**
 * 버튼을 담은 메뉴가 요청 중에 닫히지 않게 막는 데 쓴다.
 *
 * 값이 아니라 함수를 돌려준다. 렌더된 상태(`useIsMutating`)는 요청보다 한 박자 늦어서,
 * 누르자마자 ESC를 치면 아직 요청 전으로 읽고 닫아 버린다.
 */
export const useGetIsLoggingOut = () => {
  const queryClient = useQueryClient();

  return () => queryClient.isMutating({ mutationKey: LOGOUT_MUTATION_KEY }) > 0;
};
