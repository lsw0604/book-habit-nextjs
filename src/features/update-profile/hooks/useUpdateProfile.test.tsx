import type { QueryClient } from "@tanstack/react-query";
import { act } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { myBookQueryKeys } from "@/entities/my-book";
import { userQueryKeys, type UserDTO } from "@/entities/user";
import { APIError, apiClient } from "@/shared/api";
import { renderHookWithClient } from "@test/render-hook-with-client";

import { useUpdateProfile } from "./useUpdateProfile";

const RESPONSE: UserDTO = {
  id: 7,
  email: "reader@example.com",
  name: "김철수",
  birthday: "1995-05-01T00:00:00.000Z",
  gender: "MALE",
  provider: "LOCAL",
  profile: null,
};

const VARIABLES = { id: 7, payload: { name: "김철수" } };

const ME_KEY = userQueryKeys.me.queryKey;
const UNRELATED_KEY = myBookQueryKeys.list({}).queryKey;

const seed = (client: QueryClient) => {
  for (const key of [ME_KEY, UNRELATED_KEY]) {
    client.setQueryData(key, {});
  }
};

const isInvalidated = (client: QueryClient, key: readonly unknown[]) =>
  client.getQueryState(key)?.isInvalidated;

describe("useUpdateProfile", () => {
  it("apiClient.patch를 /api/user/7과 페이로드로 부른다", async () => {
    const patch = vi.spyOn(apiClient, "patch").mockResolvedValue(RESPONSE);
    const { result } = renderHookWithClient(() => useUpdateProfile());

    await act(() => result.current.mutateAsync(VARIABLES));

    expect(patch).toHaveBeenCalledWith("/api/user/7", { name: "김철수" });
  });

  it("성공하면 userQueryKeys.me만 무효화하고 관계없는 키는 그대로다", async () => {
    vi.spyOn(apiClient, "patch").mockResolvedValue(RESPONSE);
    const { result, client } = renderHookWithClient(() => useUpdateProfile());
    seed(client);

    await act(() => result.current.mutateAsync(VARIABLES));

    expect(isInvalidated(client, ME_KEY)).toBe(true);
    expect(isInvalidated(client, UNRELATED_KEY)).toBe(false);
  });

  it("실패하면 아무 키도 무효화하지 않는다", async () => {
    vi.spyOn(apiClient, "patch").mockRejectedValue(APIError.network());
    const { result, client } = renderHookWithClient(() => useUpdateProfile());
    seed(client);

    await act(() =>
      expect(result.current.mutateAsync(VARIABLES)).rejects.toThrow(),
    );

    expect(isInvalidated(client, ME_KEY)).toBe(false);
    expect(isInvalidated(client, UNRELATED_KEY)).toBe(false);
  });
});
