import { act, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import type { MyBookDetailDTO } from "@/entities/my-book";
import { userQueryKeys, type AccessDTO } from "@/entities/user";
import { APIError, apiClient } from "@/shared/api";
import { renderWithClient } from "@test/render-hook-with-client";

import { MyBookShelfStatus } from "./my-book-shelf-status";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn() }),
  usePathname: () => "/search/9788996991342",
}));

const SESSION: AccessDTO = {
  user: {
    id: 1,
    email: "reader@example.com",
    name: null,
    birthday: null,
    gender: null,
    provider: "LOCAL",
    profile: null,
  },
};

const toMyBook = (readingLog: number): MyBookDetailDTO => ({
  id: 7,
  status: "WANT_TO_READ",
  rating: 0,
  currentPage: 0,
  totalPage: null,
  readCount: 0,
  startedAt: null,
  finishedAt: null,
  lastReadAt: null,
  createdAt: "2026-01-02T09:00:00.000Z",
  updatedAt: "2026-01-02T09:00:00.000Z",
  book: {
    title: "미움받을 용기",
    subTitle: null,
    isbn: "9788996991342",
    authors: [],
    translators: [],
    publisher: null,
    thumbnail: null,
    coverImage: null,
    url: null,
    pubDate: null,
    totalPage: null,
  },
  _count: { readingLog },
});

/** 지금 상태를 다시 눌러 서재에서 빼기를 시작한다. */
const startRemoving = async ({ readingLog }: { readingLog: number }) => {
  vi.spyOn(apiClient, "get").mockResolvedValue(toMyBook(readingLog));
  const { client } = renderWithClient(
    <MyBookShelfStatus isbn="9788996991342" />,
  );
  act(() => client.setQueryData(userQueryKeys.me.queryKey, SESSION));
  fireEvent.click(
    await screen.findByRole("button", { name: /다시 누르면 서재에서 빼기$/ }),
  );
};

const confirmButton = () =>
  screen.getByRole("button", { name: "서재에서 빼기" });

it("빼는 동안 확인 창이 남아 있고 Escape로 닫히지 않는다. 실패하면 안내한다", async () => {
  let fail: (error: APIError) => void = () => {};
  vi.spyOn(apiClient, "delete").mockReturnValue(
    new Promise((_resolve, reject) => {
      fail = reject;
    }),
  );
  await startRemoving({ readingLog: 12 });
  const dialog = await screen.findByRole("alertdialog");
  fireEvent.click(confirmButton());
  await within(dialog).findByRole("button", { name: "빼는 중…" });

  fireEvent.keyDown(dialog, { key: "Escape" });
  act(() => fail(APIError.network()));

  expect(
    await within(dialog).findByText(/서버에 연결할 수 없습니다/),
  ).toBeTruthy();
  expect(screen.getAllByText(/서버에 연결할 수 없습니다/)).toHaveLength(1);

  fireEvent.click(within(dialog).getByRole("button", { name: "취소" }));
  await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
  expect(screen.getByText("내 서재에 있어요")).toBeTruthy();
  expect(screen.queryByText(/서버에 연결할 수 없습니다/)).toBeNull();
});

it("확인을 거쳐 빼면 창이 닫히고 다시 담을 수 있다. 연달아 눌러도 요청은 한 번이다", async () => {
  const remove = vi.spyOn(apiClient, "delete").mockResolvedValue(undefined);
  await startRemoving({ readingLog: 12 });
  await screen.findByRole("alertdialog");
  vi.spyOn(apiClient, "get").mockResolvedValue(null);

  act(() => {
    const button = confirmButton();
    button.click();
    button.click();
  });

  expect(await screen.findByText("아직 서재에 없어요")).toBeTruthy();
  expect(screen.queryByRole("alertdialog")).toBeNull();
  expect(remove).toHaveBeenCalledTimes(1);
});

it("잃을 기록이 없어 바로 뺄 때도 실패하면 안내한다", async () => {
  vi.spyOn(apiClient, "delete").mockRejectedValue(APIError.network());
  await startRemoving({ readingLog: 0 });

  expect(await screen.findByText(/서버에 연결할 수 없습니다/)).toBeTruthy();
  expect(screen.queryByRole("alertdialog")).toBeNull();
  expect(screen.getByText("내 서재에 있어요")).toBeTruthy();
});
