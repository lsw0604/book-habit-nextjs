import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { bookNoteQueryKeys, type BookNote } from "@/entities/book-note";
import { APIError, apiClient } from "@/shared/api";
import { renderWithClient } from "@test/render-hook-with-client";

import { DeleteBookNoteDialog } from "./delete-book-note-dialog";

const NOTE = { myBookId: 7 } as BookNote;
const KEY = bookNoteQueryKeys.byMyBook(7).queryKey;
const OTHER_KEY = bookNoteQueryKeys.byMyBook(8).queryKey;

const renderDialog = () => {
  const onDeleted = vi.fn();
  const onCancel = vi.fn();
  const { client } = renderWithClient(
    <DeleteBookNoteDialog
      note={NOTE}
      onCancel={onCancel}
      onDeleted={onDeleted}
    />,
  );
  client.setQueryData(KEY, "노트");
  client.setQueryData(OTHER_KEY, "다른 책의 노트");
  return { client, onDeleted, onCancel };
};

const deleteButton = () => screen.getByRole("button", { name: "삭제" });

it("연달아 눌러도 한 번만 지우고, 그 책만 노트가 없는 것으로 바꾼다", async () => {
  const remove = vi.spyOn(apiClient, "delete").mockResolvedValue(undefined);
  const { client, onDeleted } = renderDialog();

  act(() => {
    const button = deleteButton();
    button.click();
    button.click();
  });

  await waitFor(() => expect(onDeleted).toHaveBeenCalledTimes(1));
  expect(remove).toHaveBeenCalledTimes(1);
  expect(remove).toHaveBeenCalledWith("/api/book-note/by-my-book/7");
  expect(client.getQueryData(KEY)).toBeNull();
  expect(client.getQueryState(KEY)?.isInvalidated).toBe(true);
  expect(client.getQueryData(OTHER_KEY)).toBe("다른 책의 노트");
});

it("지우는 동안 Escape로 닫히지 않고, 실패하면 노트를 남긴 채 안내한다", async () => {
  let fail: (error: APIError) => void = () => {};
  vi.spyOn(apiClient, "delete").mockReturnValue(
    new Promise((_resolve, reject) => {
      fail = reject;
    }),
  );
  const { client, onDeleted, onCancel } = renderDialog();

  fireEvent.click(deleteButton());
  await screen.findByRole("button", { name: "삭제 중…" });
  fireEvent.keyDown(screen.getByRole("alertdialog"), { key: "Escape" });
  expect(onCancel).not.toHaveBeenCalled();

  fail(APIError.network());
  expect(await screen.findByText(/서버에 연결할 수 없습니다/)).toBeTruthy();
  expect(onDeleted).not.toHaveBeenCalled();
  expect(client.getQueryData(KEY)).toBe("노트");
});
