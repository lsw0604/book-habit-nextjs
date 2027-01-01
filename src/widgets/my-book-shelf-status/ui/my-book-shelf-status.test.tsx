import {
  act,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { expect, it, vi } from "vitest";

import type { BookNoteDTO } from "@/entities/book-note";
import type { MyBookDetailDTO } from "@/entities/my-book";
import type { MyBookTagDTO } from "@/entities/my-book-tag";
import type { QuoteDTO } from "@/entities/quote";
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

const toTag = (id: number, value: string): MyBookTagDTO => ({
  id,
  myBookId: 7,
  tag: { id: id + 100, value },
  createdAt: "2026-01-03T05:00:00.000Z",
});

const TAGS = [toTag(31, "심리학"), toTag(32, "철학")];

interface RemovalSetup {
  readingLog: number;
  /** 태그 조회의 결과. 끝나지 않거나 실패하는 요청도 넣을 수 있다. */
  tags?: () => Promise<MyBookTagDTO[]>;
  quotes?: () => Promise<QuoteDTO[]>;
  note?: () => Promise<BookNoteDTO | null>;
}

/** 지금 상태를 다시 눌러 서재에서 빼기를 시작한다. */
const startRemoving = async ({
  readingLog,
  tags = async () => [],
  quotes = async () => [],
  note = async () => null,
}: RemovalSetup) => {
  const get = vi.spyOn(apiClient, "get").mockImplementation((url) => {
    if (url === "/api/my-book-tag") return tags() as never;
    if (url === "/api/quote") return quotes() as never;
    if (url === "/api/book-note/by-my-book/7") return note() as never;
    return Promise.resolve(toMyBook(readingLog)) as never;
  });
  const { client } = renderWithClient(
    <MyBookShelfStatus isbn="9788996991342" />,
  );
  act(() => client.setQueryData(userQueryKeys.me.queryKey, SESSION));
  const button = await screen.findByRole("button", {
    name: /다시 누르면 서재에서 빼기$/,
  });
  await waitFor(() =>
    expect(get).toHaveBeenCalledWith("/api/my-book-tag", expect.anything()),
  );
  // 받은 태그가 화면에 반영될 때까지 기다린다.
  await act(() => new Promise((resolve) => setTimeout(resolve, 10)));
  fireEvent.click(button);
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

it("다른 기록이 없어도 붙인 태그가 있으면 몇 개가 사라지는지 확인한다", async () => {
  const remove = vi.spyOn(apiClient, "delete").mockResolvedValue(undefined);
  await startRemoving({ readingLog: 0, tags: async () => TAGS });

  const dialog = await screen.findByRole("alertdialog");
  expect(within(dialog).getByText(/^태그 2개도 함께 삭제됩니다/)).toBeTruthy();
  expect(remove).not.toHaveBeenCalled();
});

it.each([
  ["아직 불러오는 중이면", () => new Promise<never>(() => {})],
  ["불러오지 못했으면", () => Promise.reject(APIError.network())],
])("태그를 %s 바로 빼지 않고 확인한다", async (_case, tags) => {
  const remove = vi.spyOn(apiClient, "delete").mockResolvedValue(undefined);
  await startRemoving({ readingLog: 0, tags });

  const dialog = await screen.findByRole("alertdialog");
  expect(within(dialog).getByText(/^붙인 태그도 함께 삭제됩니다/)).toBeTruthy();
  expect(remove).not.toHaveBeenCalled();
});

const QUOTE: QuoteDTO = {
  id: 1,
  myBookId: 7,
  page: 42,
  content: "문장",
  createdAt: "2026-01-03T05:00:00.000Z",
};

const NOTE = {
  myBookId: 7,
  template: "FREE",
  customTemplate: null,
  sections: [],
} as unknown;

it.each<[string, Partial<RemovalSetup>, RegExp]>([
  ["인용구만 있는", { quotes: async () => [QUOTE] }, /^인용구 1개도 함께/],
  [
    "노트만 있는",
    { note: async () => NOTE as BookNoteDTO },
    /^독서 노트도 함께/,
  ],
  [
    "인용구를 불러오지 못한",
    { quotes: () => Promise.reject(APIError.network()) },
    /^남긴 인용구도 함께/,
  ],
  [
    "노트를 불러오지 못한",
    { note: () => Promise.reject(APIError.network()) },
    /^독서 노트도 함께/,
  ],
])("%s 책도 바로 빼지 않고 확인한다", async (_case, setup, text) => {
  const remove = vi.spyOn(apiClient, "delete").mockResolvedValue(undefined);
  await startRemoving({ readingLog: 0, ...setup });

  const dialog = await screen.findByRole("alertdialog");
  expect(within(dialog).getByText(text)).toBeTruthy();
  expect(remove).not.toHaveBeenCalled();
});
