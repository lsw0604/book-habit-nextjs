import { act } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { bookNoteQueryKeys } from "@/entities/book-note";
import { APIError, apiClient } from "@/shared/api";
import { renderHookWithClient } from "@test/render-hook-with-client";

import { useDeleteBookNoteTemplate } from "./useDeleteBookNoteTemplate";

const LIST_KEY = bookNoteQueryKeys.customTemplates.queryKey;
const NOTE_KEY = bookNoteQueryKeys.byMyBook(7).queryKey;

const setup = () => {
  const { client, result } = renderHookWithClient(useDeleteBookNoteTemplate);
  client.setQueryData(LIST_KEY, [{ id: 12 }, { id: 13 }]);
  client.setQueryData(NOTE_KEY, null);

  const isStale = (key: readonly unknown[]) =>
    client.getQueryState(key)?.isInvalidated;
  const remove = () =>
    act(() => result.current.mutateAsync(12).catch(() => {}));
  return { client, remove, isStale };
};

it("목록에서 바로 빼고, 노트를 다시 불러오게 한다", async () => {
  const request = vi.spyOn(apiClient, "delete").mockResolvedValue(undefined);
  const { client, remove, isStale } = setup();

  await remove();

  expect(request).toHaveBeenCalledWith("/api/book-note/custom-templates/12");
  expect(client.getQueryData(LIST_KEY)).toEqual([{ id: 13 }]);
  expect([LIST_KEY, NOTE_KEY].map(isStale)).toEqual([true, true]);
});

it("실패하면 그대로 두되, 이미 지운 기록법이면 목록을 다시 불러오게 한다", async () => {
  const request = vi.spyOn(apiClient, "delete");
  const { client, remove, isStale } = setup();

  request.mockRejectedValueOnce(APIError.network());
  await remove();
  expect(client.getQueryData(LIST_KEY)).toEqual([{ id: 12 }, { id: 13 }]);
  expect([LIST_KEY, NOTE_KEY].map(isStale)).toEqual([false, false]);

  request.mockRejectedValueOnce(new APIError("없음", "server", 404));
  await remove();
  expect(isStale(LIST_KEY)).toBe(true);
});
