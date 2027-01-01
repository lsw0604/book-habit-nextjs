import {
  act,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { APIError, apiClient } from "@/shared/api";
import { renderWithClient } from "@test/render-hook-with-client";

import { SettingsView } from "./settings-view";

const USER = {
  id: 7,
  email: "reader@example.com",
  name: "홍길동",
  birthday: null,
  gender: null,
  provider: "LOCAL",
  profile: null,
};

const BOOK = {
  id: 1,
  status: "READ",
  rating: 0,
  currentPage: 0,
  totalPage: null,
  readCount: 1,
  book: { title: "데미안", isbn: "1", thumbnail: null, totalPage: 300 },
};

interface Server {
  failSession?: boolean;
  failBooks?: boolean;
}

const renderSettings = ({ failSession, failBooks }: Server = {}) => {
  const get = vi.spyOn(apiClient, "get").mockImplementation(async (url) => {
    if (url === "/api/auth/me") {
      if (failSession) throw APIError.unauthorized();
      return { user: USER } as never;
    }
    if (failBooks) throw APIError.network();
    return { meta: {}, items: [BOOK, { ...BOOK, id: 2 }] } as never;
  });
  renderWithClient(<SettingsView />);
  return get;
};

const nameInput = () => screen.findByLabelText<HTMLInputElement>("이름");

const openDeleteDialog = async () => {
  fireEvent.click(await screen.findByRole("button", { name: "계정 삭제" }));
  return screen.findByRole("alertdialog", { name: "계정을 삭제할까요?" });
};

it("내 프로필과 계정 삭제를 보인다", async () => {
  renderSettings();

  expect((await nameInput()).value).toBe("홍길동");
  expect(screen.getByRole("heading", { level: 1, name: "설정" })).toBeTruthy();
  expect(
    screen
      .getAllByRole("heading", { level: 2 })
      .map(({ textContent }) => textContent),
  ).toEqual(["프로필", "계정 삭제"]);
});

it("저장하면 저장했다고 알리고, 다시 고치기 시작하면 거둔다", async () => {
  vi.spyOn(apiClient, "patch").mockResolvedValue({});
  renderSettings();

  fireEvent.change(await nameInput(), { target: { value: "김철수" } });
  fireEvent.click(screen.getByRole("button", { name: "저장" }));

  expect(await screen.findByText("프로필을 저장했어요.")).toBeTruthy();

  fireEvent.change(await nameInput(), { target: { value: "김철" } });
  expect(screen.queryByText("프로필을 저장했어요.")).toBeNull();
});

it("계정을 삭제하기 전에 함께 사라지는 책 수를 알린다", async () => {
  const get = renderSettings();
  await waitFor(() =>
    expect(get.mock.calls.some(([url]) => url === "/api/my-book")).toBe(true),
  );
  await act(async () => {});

  const dialog = await openDeleteDialog();
  expect(within(dialog).getByText(/서재의 책 2권과/)).toBeTruthy();

  fireEvent.click(within(dialog).getByRole("button", { name: "취소" }));
  await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
});

it("책 수를 불러오지 못해도 삭제할 수 있고, 모두 사라진다고 알린다", async () => {
  renderSettings({ failBooks: true });

  const dialog = await openDeleteDialog();

  expect(
    within(dialog).getByText(/서재의 책과 독서 기록, 독서 목표가 모두/),
  ).toBeTruthy();
});

it("내 정보를 불러오지 못하면 다시 시도할 수 있게 한다", async () => {
  renderSettings({ failSession: true });

  expect(await screen.findByText("내 정보를 불러오지 못했어요")).toBeTruthy();
  expect(screen.getByRole("button", { name: "다시 시도" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "계정 삭제" })).toBeNull();
});
