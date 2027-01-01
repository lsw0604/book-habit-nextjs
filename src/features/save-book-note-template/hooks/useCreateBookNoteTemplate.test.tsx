import { act } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { bookNoteQueryKeys } from "@/entities/book-note";
import { APIError, apiClient } from "@/shared/api";
import { renderHookWithClient } from "@test/render-hook-with-client";

import { useCreateBookNoteTemplate } from "./useCreateBookNoteTemplate";

const LIST_KEY = bookNoteQueryKeys.customTemplates.queryKey;
const PAYLOAD = { name: "새 기록법", sections: [{ label: "칸", prompt: "" }] };

const template = (id: number) => ({
  id,
  name: `기록법 ${id}`,
  description: "",
  sections: [],
});

const isStale = (
  client: ReturnType<typeof renderHookWithClient>["client"],
  queryKey: readonly unknown[],
) => client.getQueryState(queryKey)?.isInvalidated;

it("만든 기록법을 목록 끝에 바로 넣고 다시 불러오게 한다", async () => {
  const post = vi.spyOn(apiClient, "post").mockResolvedValue(template(13));
  const { result, client } = renderHookWithClient(useCreateBookNoteTemplate);
  client.setQueryData(LIST_KEY, [template(12)]);

  await act(() => result.current.mutateAsync(PAYLOAD));

  expect(post).toHaveBeenCalledWith("/api/book-note/custom-templates", PAYLOAD);
  expect(client.getQueryData(LIST_KEY)).toEqual([template(12), template(13)]);
  expect(isStale(client, LIST_KEY)).toBe(true);
});

it("목록을 아직 받지 않았으면 하나짜리 목록을 만들지 않는다", async () => {
  vi.spyOn(apiClient, "post").mockResolvedValue(template(13));
  const { result, client } = renderHookWithClient(useCreateBookNoteTemplate);

  await act(() => result.current.mutateAsync(PAYLOAD));

  expect(client.getQueryData(LIST_KEY)).toBeUndefined();
});

it("실패하면 목록을 그대로 둔다", async () => {
  vi.spyOn(apiClient, "post").mockRejectedValue(APIError.network());
  const { result, client } = renderHookWithClient(useCreateBookNoteTemplate);
  client.setQueryData(LIST_KEY, [template(12)]);

  await act(() => result.current.mutateAsync(PAYLOAD).catch(() => {}));

  expect(client.getQueryData(LIST_KEY)).toEqual([template(12)]);
  expect(isStale(client, LIST_KEY)).toBe(false);
});
