import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { setAuthTransitionHandlers } from "@/entities/user";
import { APIError, apiClient } from "@/shared/api";
import { renderWithClient } from "@test/render-hook-with-client";

import { DeleteAccountDialog } from "./delete-account-dialog";

const onLoggedOut = vi.fn();
let unregister: () => void;

beforeEach(() => {
  onLoggedOut.mockClear();
  unregister = setAuthTransitionHandlers({
    onAuthenticated: vi.fn(),
    onLoggedOut,
    onSessionExpired: vi.fn(),
  });
});

afterEach(() => unregister());

const renderDialog = (bookCount: number | null = 3) => {
  const onCancel = vi.fn();
  renderWithClient(
    <DeleteAccountDialog
      open
      userId={7}
      bookCount={bookCount}
      onCancel={onCancel}
    />,
  );
  return onCancel;
};

const dialog = () =>
  screen.getByRole("alertdialog", { name: "계정을 삭제할까요?" });
const deleteButton = () => screen.getByRole("button", { name: "계정 삭제" });
const pressEscape = () => fireEvent.keyDown(dialog(), { key: "Escape" });

it.each([
  [
    3,
    "서재의 책 3권과 독서 기록·독서 노트·인용구·태그, 독서 목표가 함께 삭제돼요. 되돌릴 수 없어요.",
  ],
  [
    0,
    "서재에 담은 책은 없어요. 독서 목표가 있다면 함께 삭제되고, 되돌릴 수 없어요.",
  ],
  [
    null,
    "서재의 책과 독서 기록, 독서 목표가 모두 함께 삭제돼요. 되돌릴 수 없어요.",
  ],
])("책 수가 %s이면 그에 맞게 잃는 것을 알린다", (bookCount, description) => {
  renderDialog(bookCount);

  expect(dialog()).toBeTruthy();
  expect(screen.getByText(description)).toBeTruthy();
});

it("연달아 눌러도 한 번만 요청하고, 성공하면 화면이 바뀔 때까지 막아 둔다", async () => {
  const remove = vi.spyOn(apiClient, "delete").mockResolvedValue({});
  const onCancel = renderDialog();

  act(() => {
    const button = deleteButton();
    button.click();
    button.click();
  });

  await waitFor(() => expect(onLoggedOut).toHaveBeenCalledTimes(1));
  const pending = await screen.findByRole<HTMLButtonElement>("button", {
    name: "삭제 중…",
  });
  expect(pending.disabled).toBe(true);
  pressEscape();
  expect(onCancel).not.toHaveBeenCalled();
  expect(remove).toHaveBeenCalledTimes(1);
});

it("실패하면 창을 열어 둔 채 이유를 보이고 다시 지울 수 있다", async () => {
  const error = APIError.network();
  const remove = vi
    .spyOn(apiClient, "delete")
    .mockRejectedValueOnce(error)
    .mockResolvedValueOnce({});
  renderDialog();

  fireEvent.click(deleteButton());

  expect((await screen.findByRole("alert")).textContent).toBe(
    error.userMessage,
  );
  expect(dialog()).toBeTruthy();
  expect(onLoggedOut).not.toHaveBeenCalled();

  fireEvent.click(deleteButton());

  await waitFor(() => expect(onLoggedOut).toHaveBeenCalledTimes(1));
  expect(remove).toHaveBeenCalledTimes(2);
});

it("삭제하는 동안에는 Escape로 닫히지 않고, 실패하면 닫을 수 있다", async () => {
  let fail: (error: APIError) => void = () => {};
  vi.spyOn(apiClient, "delete").mockReturnValue(
    new Promise((_resolve, reject) => {
      fail = reject;
    }),
  );
  const onCancel = renderDialog();
  fireEvent.click(deleteButton());
  await screen.findByRole("button", { name: "삭제 중…" });

  pressEscape();
  expect(onCancel).not.toHaveBeenCalled();

  fail(APIError.network());
  await screen.findByRole("alert");
  pressEscape();
  expect(onCancel).toHaveBeenCalledTimes(1);
});
