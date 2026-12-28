import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import type { ReadingGoal } from "@/entities/reading-goal";
import { APIError, apiClient } from "@/shared/api";
import { renderWithClient } from "@test/render-hook-with-client";

import { DeleteReadingGoalDialog } from "./delete-reading-goal-dialog";

const GOAL: ReadingGoal = {
  id: 3,
  year: 2026,
  month: 3,
  metric: "MINUTES",
  targetValue: 600,
  periodLabel: "2026년 3월",
  targetLabel: "10시간",
};

const renderDialog = () => {
  const onDeleted = vi.fn();
  renderWithClient(
    <DeleteReadingGoalDialog
      goal={GOAL}
      onCancel={vi.fn()}
      onDeleted={onDeleted}
    />,
  );
  return onDeleted;
};

const deleteButton = () => screen.getByRole("button", { name: "삭제" });

it("어떤 목표인지와 되돌릴 수 없음을 알려주고, 성공하면 한 번 알린다", async () => {
  vi.spyOn(apiClient, "delete").mockResolvedValue(undefined);
  const onDeleted = renderDialog();

  expect(
    screen.getByRole("alertdialog", { name: "이 목표를 삭제할까요?" }),
  ).toBeTruthy();
  expect(
    screen.getByText(/2026년 3월 독서 시간 목표\(10시간\).*되돌릴 수 없어요/),
  ).toBeTruthy();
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
    <DeleteReadingGoalDialog goal={GOAL} onCancel={onCancel} onDeleted={vi.fn()} />,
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
