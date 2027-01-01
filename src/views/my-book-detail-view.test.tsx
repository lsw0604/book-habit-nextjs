import {
  act,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import type { BookNoteDTO, BookNoteTemplateDTO } from "@/entities/book-note";
import { myBookQueryKeys, type MyBookDetailDTO } from "@/entities/my-book";
import type { QuoteDTO } from "@/entities/quote";
import type { ReadingLogListItemDTO } from "@/entities/reading-log";
import { APIError, apiClient } from "@/shared/api";
import { renderWithClient } from "@test/render-hook-with-client";

import { MyBookDetailView } from "./my-book-detail-view";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

const MY_BOOK: MyBookDetailDTO = {
  id: 7,
  status: "CURRENTLY_READING",
  rating: 0,
  currentPage: 30,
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
    authors: ["기시미 이치로"],
    translators: [],
    publisher: null,
    thumbnail: null,
    coverImage: null,
    url: null,
    pubDate: null,
    totalPage: 300,
  },
  _count: { readingLog: 0 },
};

const LOG: ReadingLogListItemDTO = {
  id: 1,
  myBookId: 7,
  startPage: 10,
  endPage: 30,
  startTime: "2026-01-03T05:00:00.000Z",
  endTime: "2026-01-03T05:35:00.000Z",
  readingMinutes: 35,
  date: "2026-01-03T00:00:00.000Z",
  memo: "메모 1",
  createdAt: "2026-01-03T05:35:00.000Z",
  updatedAt: "2026-01-03T05:35:00.000Z",
  book: { title: "미움받을 용기", thumbnail: null },
};

const TEMPLATES: BookNoteTemplateDTO[] = [
  {
    template: "FREE",
    name: "자유 노트",
    description: "자유롭게 적어요.",
    recommended: true,
    sections: [
      {
        key: "body",
        label: "노트",
        prompt: "무엇이 남았나요?",
        placeholder: "",
        maxLength: 1000,
      },
    ],
  },
];

const NOTE: BookNoteDTO = {
  myBookId: 7,
  template: "FREE",
  customTemplate: null,
  sections: [
    {
      ...TEMPLATES[0].sections[0],
      content: "남긴 생각",
      removed: false,
      updatedAt: null,
    },
  ],
  createdAt: "2026-01-03T05:00:00.000Z",
  updatedAt: "2026-01-03T05:00:00.000Z",
};

interface Server {
  logs: ReadingLogListItemDTO[];
  quotes: QuoteDTO[];
  note: BookNoteDTO | null;
  myBook?: Partial<MyBookDetailDTO>;
  /** 책 정보 조회를 실패시킨다. */
  failMyBook?: boolean;
}

/** 응답을 도중에 바꿀 수 있게 `server`를 그대로 읽는다. */
const renderDetail = (server: Server) => {
  const answers: Record<string, () => unknown> = {
    "/api/my-book/7": () => {
      if (server.failMyBook) throw APIError.network();
      return { ...MY_BOOK, ...server.myBook };
    },
    "/api/my-book-tag": () => [],
    "/api/quote": () => server.quotes,
    "/api/book-note/templates": () => TEMPLATES,
    "/api/book-note/custom-templates": () => [],
    "/api/book-note/by-my-book/7": () => server.note,
    "/api/reading-log": () => ({
      meta: { hasNextPage: false },
      items: server.logs,
    }),
  };
  vi.spyOn(apiClient, "get").mockImplementation(async (url) => {
    const answer = answers[url];
    if (!answer) throw new Error(`준비하지 않은 조회: ${url}`);
    return answer() as never;
  });

  return renderWithClient(<MyBookDetailView myBookId={7} />);
};

/** 본문의 두 구역 이름. 뒤에는 레일의 구역이 온다. */
const mainSections = () =>
  screen
    .getAllByRole("heading", { level: 2 })
    .slice(0, 2)
    .map(({ textContent }) => textContent);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(2026, 2, 15, 10) });
});

afterEach(() => {
  vi.useRealTimers();
});

it("글이 하나라도 있으면 노트가 맨 위다: 기록만 있을 때", async () => {
  renderDetail({ logs: [LOG], quotes: [], note: null });

  await screen.findByText("메모 1");
  await screen.findByText("아직 독서 노트가 없어요");

  expect(mainSections()).toEqual(["독서 노트", "기록과 인용구"]);
});

it("글이 하나라도 있으면 노트가 맨 위다: 노트만 있을 때", async () => {
  renderDetail({ logs: [], quotes: [], note: NOTE });

  await screen.findByText("남긴 생각");
  await screen.findByText("아직 남긴 기록이 없어요");

  expect(mainSections()).toEqual(["독서 노트", "기록과 인용구"]);
});

it("처음 담은 책은 기록 안내가 먼저다", async () => {
  renderDetail({ logs: [], quotes: [], note: null });

  await screen.findByText("아직 남긴 기록이 없어요");
  await screen.findByText("아직 독서 노트가 없어요");

  expect(mainSections()).toEqual(["기록과 인용구", "독서 노트"]);
  // 버튼이 둘이면 여기서 실패한다.
  expect(screen.getByRole("button", { name: "기록 추가" })).toBeTruthy();
});

it("노트를 쓰는 중에 순서가 바뀌어도 쓰던 글이 남는다", async () => {
  const server: Server = { logs: [], quotes: [], note: null };
  const { client } = renderDetail(server);

  fireEvent.click(await screen.findByRole("button", { name: "노트 쓰기" }));
  fireEvent.change(await screen.findByRole("textbox", { name: "노트" }), {
    target: { value: "쓰던 글" },
  });
  expect(mainSections()).toEqual(["기록과 인용구", "독서 노트"]);

  server.logs = [LOG];
  await act(() => client.invalidateQueries());

  await waitFor(() =>
    expect(mainSections()).toEqual(["독서 노트", "기록과 인용구"]),
  );
  expect(
    screen.getByRole<HTMLTextAreaElement>("textbox", { name: "노트" }).value,
  ).toBe("쓰던 글");
});

it("책 정보를 다시 불러오다 실패해도 쓰던 노트가 남는다", async () => {
  const server: Server = { logs: [LOG], quotes: [], note: null };
  const { client } = renderDetail(server);
  fireEvent.click(await screen.findByRole("button", { name: "노트 쓰기" }));
  fireEvent.change(await screen.findByRole("textbox", { name: "노트" }), {
    target: { value: "쓰던 글" },
  });

  server.failMyBook = true;
  await act(() => client.invalidateQueries());
  await waitFor(() =>
    expect(
      client.getQueryState(myBookQueryKeys.detail(7).queryKey)?.status,
    ).toBe("error"),
  );

  expect(
    screen.getByRole<HTMLTextAreaElement>("textbox", { name: "노트" }).value,
  ).toBe("쓰던 글");
});

it("다 읽은 책은 책 제목 아래에서 별점을 고칠 수 있다", async () => {
  renderDetail({
    logs: [LOG],
    quotes: [],
    note: null,
    myBook: { status: "READ", rating: 4 },
  });

  const rating = await screen.findByRole("radiogroup", { name: "내 별점" });

  expect(rating.closest("header")).not.toBeNull();
  expect(screen.getByRole("radio", { checked: true }).ariaLabel).toMatch(
    /^별 4개/,
  );
  // 고르는 칸이 값도 보이므로 글자로 한 번 더 적지 않는다.
  expect(screen.queryByText(/4\.0/)).toBeNull();
});

it("다 읽은 책은 기록이 없어도 0%로 보이지 않고, 진행 바 없이 쪽수만 보인다", async () => {
  renderDetail({
    logs: [],
    quotes: [],
    note: null,
    myBook: { status: "READ", currentPage: 0 },
  });

  const rating = await screen.findByRole("radiogroup", { name: "내 별점" });
  const header = within(rating.closest("header")!);

  expect(header.getByText("300쪽")).toBeTruthy();
  expect(header.queryByText(/0%/)).toBeNull();
  expect(header.queryByRole("progressbar")).toBeNull();
});

it("다시 읽는 책은 진행 바를 남기고, 매긴 별점은 그 아래에 보인다", async () => {
  renderDetail({
    logs: [LOG],
    quotes: [],
    note: null,
    myBook: { status: "CURRENTLY_READING", rating: 4 },
  });

  const rating = await screen.findByRole("radiogroup", { name: "내 별점" });
  const progress = screen.getByRole("progressbar");

  expect(
    progress.compareDocumentPosition(rating) & Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
});
