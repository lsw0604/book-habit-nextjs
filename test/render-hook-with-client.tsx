import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, renderHook } from "@testing-library/react";
import type { ReactElement, ReactNode } from "react";

const createTestContext = () => {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );

  return { client, wrapper };
};

/**
 * TanStack Query를 쓰는 훅을 테스트용 QueryClient 안에서 실행한다.
 *
 * 클라이언트를 매번 새로 만드는 이유는 테스트끼리 캐시가 섞이지 않게 하기 위해서고,
 * 재시도를 끄는 이유는 실패를 확인하는 테스트가 재시도 간격만큼 기다리지 않게
 * 하기 위해서다.
 */
export function renderHookWithClient<T>(hook: () => T) {
  const { client, wrapper } = createTestContext();
  const { result } = renderHook(hook, { wrapper });

  return { result, client };
}

/** 뮤테이션을 직접 호출하는 UI를 같은 조건에서 그린다. */
export function renderWithClient(ui: ReactElement) {
  const { client, wrapper } = createTestContext();

  return { ...render(ui, { wrapper }), client };
}
