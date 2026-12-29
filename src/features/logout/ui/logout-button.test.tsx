import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { setAuthTransitionHandlers } from "@/entities/user";
import { APIError, apiClient } from "@/shared/api";
import { renderWithClient } from "@test/render-hook-with-client";

import { LogoutButton } from "./logout-button";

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

const button = () => screen.getByRole<HTMLButtonElement>("button");

it("성공하면 로그아웃을 알리고, 화면이 바뀔 때까지 버튼을 막아 둔다", async () => {
  const post = vi.spyOn(apiClient, "post").mockResolvedValue(undefined);
  renderWithClient(<LogoutButton />);

  fireEvent.click(button());

  await waitFor(() => expect(onLoggedOut).toHaveBeenCalledTimes(1));
  expect(post).toHaveBeenCalledWith("/api/auth/logout");
  expect(button().disabled).toBe(true);
});

it("연달아 눌러도 한 번만 요청한다", async () => {
  const post = vi.spyOn(apiClient, "post").mockResolvedValue(undefined);
  renderWithClient(<LogoutButton />);

  act(() => {
    button().click();
    button().click();
  });

  await waitFor(() => expect(onLoggedOut).toHaveBeenCalled());
  expect(post).toHaveBeenCalledTimes(1);
});

// 쿠키는 서버만 지울 수 있다. 실패했는데 로그아웃한 것처럼 보이면 안 된다.
it("실패하면 로그아웃을 알리지 않고 이유를 보인 뒤 다시 누를 수 있다", async () => {
  const error = APIError.network();
  vi.spyOn(apiClient, "post").mockRejectedValue(error);
  renderWithClient(<LogoutButton />);

  fireEvent.click(button());

  expect((await screen.findByRole("alert")).textContent).toBe(
    error.userMessage,
  );
  expect(onLoggedOut).not.toHaveBeenCalled();
  expect(button().disabled).toBe(false);
});
