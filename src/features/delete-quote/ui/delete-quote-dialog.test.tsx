import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { quoteQueryKeys, type Quote } from "@/entities/quote";
import { APIError, apiClient } from "@/shared/api";
import { renderWithClient } from "@test/render-hook-with-client";

import { DeleteQuoteDialog } from "./delete-quote-dialog";

const QUOTE: Quote = { id: 3, myBookId: 7, page: 42, content: "지울 문장" };
const LIST_KEY = quoteQueryKeys.list(7).queryKey;
const OTHER_LIST_KEY = quoteQueryKeys.list(8).queryKey;

const renderDialog = () => {
  const onDeleted = vi.fn();
  const onCancel = vi.fn();
  const { client } = renderWithClient(
    <DeleteQuoteDialog
      quote={QUOTE}
      onCancel={onCancel}
      onDeleted={onDeleted}
    />,
  );
  client.setQueryData(LIST_KEY, []);
  client.setQueryData(OTHER_LIST_KEY, []);

  const invalidated = () =>
    [LIST_KEY, OTHER_LIST_KEY].map(
      (key) => client.getQueryState(key)?.isInvalidated,
    );
  return { onDeleted, onCancel, invalidated };
};

const deleteButton = () => screen.getByRole("button", { name: "삭제" });

it("지울 문장을 보여주고, 연달아 눌러도 한 번만 지운 뒤 그 책의 목록을 갱신한다", async () => {
  const remove = vi.spyOn(apiClient, "delete").mockResolvedValue(undefined);
  const { onDeleted, invalidated } = renderDialog();

  expect(screen.getByText("지울 문장")).toBeTruthy();
  act(() => {
    const button = deleteButton();
    button.click();
    button.click();
  });

  await waitFor(() => expect(onDeleted).toHaveBeenCalledTimes(1));
  expect(remove).toHaveBeenCalledTimes(1);
  expect(remove).toHaveBeenCalledWith("/api/quote/3");
  expect(invalidated()).toEqual([true, false]);
});

it("지우는 동안 Escape로 닫히지 않고, 실패하면 창을 열어 둔 채 안내한다", async () => {
  let fail: (error: APIError) => void = () => {};
  vi.spyOn(apiClient, "delete").mockReturnValue(
    new Promise((_resolve, reject) => {
      fail = reject;
    }),
  );
  const { onDeleted, onCancel, invalidated } = renderDialog();

  fireEvent.click(deleteButton());
  await screen.findByRole("button", { name: "삭제 중…" });
  fireEvent.keyDown(screen.getByRole("alertdialog"), { key: "Escape" });
  expect(onCancel).not.toHaveBeenCalled();

  fail(APIError.network());
  expect(await screen.findByText(/서버에 연결할 수 없습니다/)).toBeTruthy();
  expect(onDeleted).not.toHaveBeenCalled();
  expect(invalidated()).toEqual([false, false]);
});
