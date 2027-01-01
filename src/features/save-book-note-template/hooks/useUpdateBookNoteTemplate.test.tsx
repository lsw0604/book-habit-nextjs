import { act } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { bookNoteQueryKeys } from "@/entities/book-note";
import { APIError, apiClient } from "@/shared/api";
import { renderHookWithClient } from "@test/render-hook-with-client";

import { useUpdateBookNoteTemplate } from "./useUpdateBookNoteTemplate";

const LIST_KEY = bookNoteQueryKeys.customTemplates.queryKey;
const NOTE_KEYS = [7, 8].map((id) => bookNoteQueryKeys.byMyBook(id).queryKey);

const template = (id: number, name = `기록법 ${id}`) => ({
  id,
  name,
  description: "",
  sections: [],
});

const PAYLOAD = { name: "새 이름", description: "", sections: [] };

const setup = () => {
  const context = renderHookWithClient(useUpdateBookNoteTemplate);
  const { client, result } = context;
  client.setQueryData(LIST_KEY, [template(12), template(13)]);
  for (const key of NOTE_KEYS) client.setQueryData(key, null);

  const isStale = (key: readonly unknown[]) =>
    client.getQueryState(key)?.isInvalidated;
  const update = () =>
    act(() =>
      result.current
        .mutateAsync({ id: 12, payload: PAYLOAD })
        .then(() => {})
        .catch(() => {}),
    );
  return { client, update, isStale };
};

it("목록의 그 기록법을 바꾸고, 모든 책의 노트를 다시 불러오게 한다", async () => {
  const put = vi
    .spyOn(apiClient, "put")
    .mockResolvedValue(template(12, "새 이름"));
  const { client, update, isStale } = setup();

  await update();

  expect(put).toHaveBeenCalledWith(
    "/api/book-note/custom-templates/12",
    PAYLOAD,
  );
  expect(client.getQueryData(LIST_KEY)).toEqual([
    template(12, "새 이름"),
    template(13),
  ]);
  expect([LIST_KEY, ...NOTE_KEYS].map(isStale)).toEqual([true, true, true]);
});

it("실패하면 그대로 두되, 이미 지운 기록법이면 목록을 다시 불러오게 한다", async () => {
  const put = vi.spyOn(apiClient, "put");
  const { client, update, isStale } = setup();

  put.mockRejectedValueOnce(APIError.network());
  await update();
  expect(client.getQueryData(LIST_KEY)).toEqual([template(12), template(13)]);
  expect([LIST_KEY, ...NOTE_KEYS].map(isStale)).toEqual([false, false, false]);

  put.mockRejectedValueOnce(new APIError("없음", "server", 404));
  await update();
  expect([LIST_KEY, ...NOTE_KEYS].map(isStale)).toEqual([true, false, false]);
});
