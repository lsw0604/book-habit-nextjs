import { act, fireEvent, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { APIError, apiClient } from "@/shared/api";
import { renderWithClient } from "@test/render-hook-with-client";

import { DeleteBookNoteTemplateDialog } from "./delete-book-note-template-dialog";

const UNSAVED = /지금 쓰던 글은 아직 저장하지 않아 사라져요/;

const renderDialog = (hasUnsavedText = false) => {
  const onCancel = vi.fn();
  const onDeleted = vi.fn();
  renderWithClient(
    <DeleteBookNoteTemplateDialog
      template={{ id: 12, name: "소설 노트" }}
      hasUnsavedText={hasUnsavedText}
      onCancel={onCancel}
      onDeleted={onDeleted}
    />,
  );
  return { onCancel, onDeleted };
};

it("무엇이 남고 무엇이 사라지는지 알린다", () => {
  renderDialog();

  expect(
    screen.getByRole("alertdialog", {
      name: "'소설 노트' 기록법을 삭제할까요?",
    }),
  ).toBeTruthy();
  expect(screen.getByText(/이미 쓴 노트는 그대로 남아요/)).toBeTruthy();
  expect(screen.queryByText(UNSAVED)).toBeNull();
});

it("쓰던 글이 사라질 때만 그 말을 덧붙인다", () => {
  renderDialog(true);

  expect(screen.getByText(UNSAVED)).toBeTruthy();
});

it("지우는 동안 ESC로 닫히지 않고, 실패하면 이유를 보인다", async () => {
  let fail: (error: APIError) => void = () => {};
  const request = vi.spyOn(apiClient, "delete").mockReturnValue(
    new Promise((_resolve, reject) => {
      fail = reject;
    }),
  );
  const { onCancel, onDeleted } = renderDialog();

  act(() => {
    const button = screen.getByRole("button", { name: "삭제" });
    button.click();
    button.click();
  });
  await screen.findByRole("button", { name: "삭제 중…" });
  fireEvent.keyDown(screen.getByRole("alertdialog"), { key: "Escape" });
  expect(onCancel).not.toHaveBeenCalled();
  act(() => fail(new APIError("없음", "server", 404)));

  expect(await screen.findByText("이미 지운 기록법이에요.")).toBeTruthy();
  expect(request).toHaveBeenCalledTimes(1);
  expect(onDeleted).not.toHaveBeenCalled();
});
