import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { userQueryKeys, type AccessDTO } from "@/entities/user";
import { apiClient } from "@/shared/api";
import { renderWithClient } from "@test/render-hook-with-client";

import { AccountMenu } from "./account-menu";

vi.mock("next/navigation", () => ({ usePathname: () => "/search/123" }));

const session = (name: string | null): AccessDTO => ({
  user: {
    id: 1,
    email: "reader@example.com",
    name,
    birthday: null,
    gender: null,
    provider: "LOCAL",
    profile: null,
  },
});

const signIn = (name: string | null) => {
  const { client } = renderWithClient(<AccountMenu />);
  act(() => {
    client.setQueryData(userQueryKeys.me.queryKey, session(name));
  });
};

const openMenu = async () =>
  fireEvent.click(await screen.findByRole("button", { name: "내 계정" }));

it("로그인하지 않았으면 보던 화면으로 돌아오는 로그인 링크를 보인다", () => {
  renderWithClient(<AccountMenu />);

  expect(
    screen.getByRole("link", { name: "로그인" }).getAttribute("href"),
  ).toBe("/login?redirectTo=%2Fsearch%2F123");
  expect(screen.queryByRole("button")).toBeNull();
});

it("로그인했으면 메뉴에 이름과 이메일, 로그아웃을 보인다", async () => {
  signIn("이독서");
  await openMenu();

  expect(await screen.findByText("이독서")).toBeTruthy();
  expect(screen.getByText("reader@example.com")).toBeTruthy();
  expect(screen.getByRole("button", { name: "로그아웃" })).toBeTruthy();
});

it("이름이 없으면 이메일을 한 번만 보인다", async () => {
  signIn(null);
  await openMenu();

  expect(await screen.findAllByText("reader@example.com")).toHaveLength(1);
});

it("설정으로 가는 링크를 누르면 메뉴를 닫는다", async () => {
  signIn("이독서");
  await openMenu();
  const link = await screen.findByRole("link", { name: "설정" });

  expect(link.getAttribute("href")).toBe("/settings");
  // jsdom은 화면 이동을 지원하지 않는다.
  link.addEventListener("click", (event) => event.preventDefault());
  fireEvent.click(link);

  await waitFor(() => expect(screen.queryByText("이독서")).toBeNull());
});

// 닫히면 실패 안내를 볼 곳이 없어 로그아웃된 줄 안다.
it("로그아웃하는 동안에는 ESC로 닫히지 않는다", async () => {
  vi.spyOn(apiClient, "post").mockReturnValue(new Promise(() => {}));
  signIn("이독서");
  await openMenu();
  const logout = await screen.findByRole("button", { name: "로그아웃" });

  // 상태가 화면에 반영되기 전, 누르자마자 치는 ESC까지 막아야 한다.
  await act(async () => {
    logout.click();
    fireEvent.keyDown(document.body, { key: "Escape" });
  });

  expect(screen.getByText("reader@example.com")).toBeTruthy();
});
