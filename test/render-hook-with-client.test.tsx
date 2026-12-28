import { useQueryClient } from "@tanstack/react-query";
import { expect, it } from "vitest";

import { renderHookWithClient } from "@test/render-hook-with-client";

it("훅이 같은 QueryClient를 쓴다", () => {
  const { result, client } = renderHookWithClient(() => useQueryClient());

  expect(result.current).toBe(client);
});

it("호출할 때마다 새 QueryClient를 만든다", () => {
  const first = renderHookWithClient(() => useQueryClient());
  const second = renderHookWithClient(() => useQueryClient());

  expect(first.client).not.toBe(second.client);
});
