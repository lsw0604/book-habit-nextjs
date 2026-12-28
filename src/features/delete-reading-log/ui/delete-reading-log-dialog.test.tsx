import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import type { ReadingLogSummary } from "@/entities/reading-log";
import { APIError, apiClient } from "@/shared/api";
import { renderWithClient } from "@test/render-hook-with-client";

import { DeleteReadingLogDialog } from "./delete-reading-log-dialog";

const LOG = {
  id: 3,
  myBookId: 7,
  date: new Date(2026, 0, 3),
} as ReadingLogSummary;

const renderDialog = () => {
  const onDeleted = vi.fn();
  renderWithClient(
    <DeleteReadingLogDialog
      log={LOG}
      onCancel={vi.fn()}
      onDeleted={onDeleted}
    />,
  );
  return onDeleted;
};

const deleteButton = () => screen.getByRole("button", { name: "삭제" });

it("어느 날 기록인지 알려주고, 성공하면 한 번 알린다", async () => {
  vi.spyOn(apiClient, "delete").mockResolvedValue(undefined);
  const onDeleted = renderDialog();

  expect(screen.getByText(/01월 03일 기록이 삭제되고/)).toBeTruthy();
  fireEvent.click(deleteButton());

  await waitFor(() => expect(onDeleted).toHaveBeenCalledTimes(1));
});

it("실패하면 창을 열어 둔 채 안내한다", async () => {
  vi.spyOn(apiClient, "delete").mockRejectedValue(APIError.network());
  const onDeleted = renderDialog();

  fireEvent.click(deleteButton());

  expect(await screen.findByText(/서버에 연결할 수 없습니다/)).toBeTruthy();
  expect(screen.getByRole("alertdialog")).toBeTruthy();
  expect(onDeleted).not.toHaveBeenCalled();
});

it("삭제를 연달아 눌러도 요청은 한 번이다", async () => {
  const remove = vi.spyOn(apiClient, "delete").mockResolvedValue(undefined);
  const onDeleted = renderDialog();

  act(() => {
    const button = deleteButton();
    button.click();
    button.click();
  });

  await waitFor(() => expect(onDeleted).toHaveBeenCalledTimes(1));
  expect(remove).toHaveBeenCalledTimes(1);
});

it("삭제하는 동안에는 Escape로 닫히지 않고, 끝나면 닫을 수 있다", async () => {
  let fail: (error: APIError) => void = () => {};
  vi.spyOn(apiClient, "delete").mockReturnValue(
    new Promise((_resolve, reject) => {
      fail = reject;
    }),
  );
  const onCancel = vi.fn();
  renderWithClient(
    <DeleteReadingLogDialog log={LOG} onCancel={onCancel} onDeleted={vi.fn()} />,
  );
  fireEvent.click(deleteButton());
  await screen.findByRole("button", { name: "삭제 중…" });

  fireEvent.keyDown(screen.getByRole("alertdialog"), { key: "Escape" });
  expect(onCancel).not.toHaveBeenCalled();

  fail(APIError.network());
  expect(await screen.findByText(/서버에 연결할 수 없습니다/)).toBeTruthy();
  fireEvent.keyDown(screen.getByRole("alertdialog"), { key: "Escape" });
  expect(onCancel).toHaveBeenCalledTimes(1);
});
