import { act, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { useCachedSession, type AccessDTO } from "@/entities/user";
import { APIError, apiClient, authClient } from "@/shared/api";
import { renderHookWithClient } from "@test/render-hook-with-client";

import { useRestoreSession } from "./useRestoreSession";

const SESSION: AccessDTO = {
  user: {
    id: 1,
    email: "reader@example.com",
    name: null,
    birthday: null,
    gender: null,
    provider: "LOCAL",
    profile: null,
  },
};

const render = (needsRestore: boolean) =>
  renderHookWithClient(() => {
    useRestoreSession(needsRestore);
    return useCachedSession();
  });

it("토큰을 갱신한 뒤 세션을 받아 로그인 상태로 바꾼다", async () => {
  const calls: string[] = [];
  vi.spyOn(authClient, "post").mockImplementation(async (url) => {
    calls.push(url);
    return undefined as never;
  });
  vi.spyOn(apiClient, "get").mockImplementation(async (url) => {
    calls.push(url);
    return SESSION as never;
  });

  const { result } = render(true);

  expect(result.current.isAuthenticated).toBe(false);
  await waitFor(() => expect(result.current.isAuthenticated).toBe(true));
  expect(calls).toEqual(["/api/auth/refresh", "/api/auth/me"]);
});

it("복구할 세션이 없으면 요청하지 않는다", async () => {
  const post = vi.spyOn(authClient, "post").mockResolvedValue(undefined);
  const get = vi.spyOn(apiClient, "get").mockResolvedValue(SESSION);

  render(false);
  await act(async () => {});

  expect(post).not.toHaveBeenCalled();
  expect(get).not.toHaveBeenCalled();
});

// `apiClient`로 물으면 인터셉터가 세션 만료로 처리해 로그인 화면으로 보낸다.
it("갱신에 실패하면 한 번만 시도하고 비로그인으로 둔다", async () => {
  const post = vi
    .spyOn(authClient, "post")
    .mockRejectedValue(APIError.unauthorized());
  const get = vi.spyOn(apiClient, "get").mockResolvedValue(SESSION);

  const { result } = render(true);
  await waitFor(() => expect(post).toHaveBeenCalledTimes(1));
  await act(() => new Promise((resolve) => setTimeout(resolve, 20)));

  expect(post).toHaveBeenCalledTimes(1);
  expect(get).not.toHaveBeenCalled();
  expect(result.current.isAuthenticated).toBe(false);
});
