import type { QueryClient } from "@tanstack/react-query";
import { act } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { myBookQueryKeys } from "@/entities/my-book";
import {
  setAuthTransitionHandlers,
  userQueryKeys,
  type UserDTO,
} from "@/entities/user";
import { APIError, apiClient } from "@/shared/api";
import { renderHookWithClient } from "@test/render-hook-with-client";

import { useDeleteAccount } from "./useDeleteAccount";

const RESPONSE: UserDTO = {
  id: 7,
  email: "reader@example.com",
  name: "홍길동",
  birthday: null,
  gender: null,
  provider: "LOCAL",
  profile: null,
};

const CACHED_KEYS = [
  userQueryKeys.me.queryKey,
  myBookQueryKeys.list({}).queryKey,
];

const seed = (client: QueryClient) => {
  for (const key of CACHED_KEYS) {
    client.setQueryData(key, {});
  }
};

describe("useDeleteAccount", () => {
  const onLoggedOut = vi.fn();
  let unregister: () => void;

  beforeEach(() => {
    onLoggedOut.mockClear();
    unregister = setAuthTransitionHandlers({
      onAuthenticated: vi.fn(),
      onLoggedOut,
      onSessionExpired: vi.fn(),
    });
  });

  afterEach(() => {
    unregister();
  });

  it("apiClient.delete를 /api/user/7로 부른다", async () => {
    const remove = vi.spyOn(apiClient, "delete").mockResolvedValue(RESPONSE);
    const { result } = renderHookWithClient(() => useDeleteAccount());

    await act(() => result.current.mutateAsync(7));

    expect(remove).toHaveBeenCalledWith("/api/user/7");
  });

  it("성공하면 onLoggedOut이 한 번 불리고 캐시는 건드리지 않는다", async () => {
    vi.spyOn(apiClient, "delete").mockResolvedValue(RESPONSE);
    const { result, client } = renderHookWithClient(() => useDeleteAccount());
    seed(client);

    await act(() => result.current.mutateAsync(7));

    expect(onLoggedOut).toHaveBeenCalledTimes(1);
    for (const key of CACHED_KEYS) {
      expect(client.getQueryState(key)?.isInvalidated).toBe(false);
      expect(client.getQueryData(key)).toEqual({});
    }
  });

  it("실패하면 onLoggedOut이 불리지 않는다", async () => {
    vi.spyOn(apiClient, "delete").mockRejectedValue(APIError.network());
    const { result } = renderHookWithClient(() => useDeleteAccount());

    await act(() => expect(result.current.mutateAsync(7)).rejects.toThrow());

    expect(onLoggedOut).not.toHaveBeenCalled();
  });
});
