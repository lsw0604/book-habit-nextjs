import {
  act,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { format, startOfMonth, subDays, subMonths } from "date-fns";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import type { MyBookListItemDTO, MyBookStatus } from "@/entities/my-book";
import type { ReadingGoalDTO } from "@/entities/reading-goal";
import type { ReadingLogListItemDTO } from "@/entities/reading-log";
import { userQueryKeys, type AccessDTO } from "@/entities/user";
import { APIError, apiClient } from "@/shared/api";
import { renderWithClient } from "@test/render-hook-with-client";

import { HomeView } from "./home-view";

const TODAY = new Date(2026, 2, 15, 10);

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

const book = (
  id: number,
  title: string,
  status: MyBookStatus,
): MyBookListItemDTO => ({
  id,
  status,
  rating: 0,
  currentPage: 120,
  totalPage: null,
  readCount: 0,
  book: { title, isbn: String(id), thumbnail: null, totalPage: 300 },
});

const log = (date: Date): ReadingLogListItemDTO => ({
  id: date.getTime(),
  myBookId: 7,
  startPage: 10,
  endPage: 40,
  startTime: "2026-01-01T05:00:00.000Z",
  endTime: "2026-01-01T06:00:00.000Z",
  readingMinutes: 60,
  date: `${format(date, "yyyy-MM-dd")}T00:00:00.000Z`,
  memo: null,
  createdAt: "",
  updatedAt: "",
  book: { title: "미움받을 용기", thumbnail: null },
});

const goal = (
  id: number,
  metric: ReadingGoalDTO["metric"],
  targetValue: number,
): ReadingGoalDTO => ({
  id,
  year: 2026,
  month: 3,
  metric,
  targetValue,
  createdAt: "",
  updatedAt: "",
});

interface Server {
  books: MyBookListItemDTO[];
  logs: ReadingLogListItemDTO[];
  goals: ReadingGoalDTO[];
  /** 기록 조회를 실패시킨다. */
  failLogs?: boolean;
}

/** 서버처럼 기간으로 거른다. 그래야 달을 옮겼을 때 그 달만 불러오는지 확인된다. */
const mockServer = ({ books, logs, goals, failLogs }: Server) =>
  vi.spyOn(apiClient, "get").mockImplementation(async (url, options) => {
    const params = (options as { params?: { from?: string; to?: string } })
      ?.params;
    if (url === "/api/my-book") return { meta: {}, items: books } as never;
    if (url === "/api/reading-goal") return goals as never;
    if (failLogs) throw APIError.network();

    const items = logs.filter(({ date }) => {
      const key = date.slice(0, 10);
      return (
        (!params?.from || key >= params.from) &&
        (!params?.to || key <= params.to)
      );
    });
    return { meta: { hasNextPage: false }, items } as never;
  });

const renderHome = (server: Partial<Server> = {}) => {
  const get = mockServer({ books: [], logs: [], goals: [], ...server });
  const { client } = renderWithClient(<HomeView />);
  act(() => {
    client.setQueryData(userQueryKeys.me.queryKey, SESSION);
  });
  return get;
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: TODAY });
});

afterEach(() => {
  vi.useRealTimers();
});

it("로그인하지 않았으면 아무것도 조회하지 않고 로그인과 검색으로 안내한다", async () => {
  const get = mockServer({ books: [], logs: [], goals: [] });
  renderWithClient(<HomeView />);
  await act(async () => {});

  expect(
    screen.getByRole("link", { name: "로그인" }).getAttribute("href"),
  ).toBe("/login");
  expect(screen.getByRole("link", { name: /책 검색하기/ })).toBeTruthy();
  expect(get).not.toHaveBeenCalled();
});

it("읽는 중인 책, 독서 활동, 이번 달 목표 순으로 보인다", async () => {
  renderHome();

  await screen.findByRole("heading", { level: 2, name: "읽는 중" });
  const names = screen
    .getAllByRole("heading", { level: 2 })
    .map(({ textContent }) => textContent);
  expect(names).toEqual(["읽는 중", "독서 활동", "2026년 3월", "3월 목표"]);
});

it("마지막으로 읽은 책에 바로 기록하고, 나머지는 권수로 알린다", async () => {
  renderHome({
    books: [
      book(9, "담아 둔 책", "WANT_TO_READ"),
      book(7, "미움받을 용기", "CURRENTLY_READING"),
      book(8, "데미안", "CURRENTLY_READING"),
    ],
  });

  fireEvent.click(await screen.findByRole("button", { name: "기록 추가" }));

  const dialog = await screen.findByRole("dialog", { name: "독서 기록 추가" });
  expect(within(dialog).getByText("미움받을 용기")).toBeTruthy();
  expect(
    within(dialog).getByRole<HTMLInputElement>("textbox", { name: "시작 쪽" })
      .value,
  ).toBe("120");
  expect(screen.getByText("서재에서 읽는 중인 책 1권 더 보기")).toBeTruthy();
  expect(screen.queryByText("담아 둔 책")).toBeNull();
});

it("읽는 중인 책이 없으면 담아 둔 책 세 권까지에서 골라 시작한다", async () => {
  renderHome({
    books: [1, 2, 3, 4].map((id) => book(id, `책 ${id}`, "WANT_TO_READ")),
  });

  fireEvent.click(
    await screen.findByRole("button", { name: "책 2 기록 추가" }),
  );

  const dialog = await screen.findByRole("dialog");
  expect(within(dialog).getByText("책 2")).toBeTruthy();
  expect(screen.queryByText("책 4")).toBeNull();
});

it("서재가 비었으면 책 검색으로 안내한다", async () => {
  renderHome({ books: [book(1, "다 읽은 책", "READ")] });

  expect(await screen.findByText("지금 읽는 책이 없어요")).toBeTruthy();
});

it("연속 기록은 달을 넘겨 세고, 이번 달 요약은 이번 달만 센다", async () => {
  renderHome({
    // 오늘은 아직 읽지 않았고 어제부터 2월 27일까지 16일을 이어 읽었다.
    logs: Array.from({ length: 16 }, (_, index) =>
      log(subDays(TODAY, index + 1)),
    ),
  });

  expect(await screen.findByText("16일")).toBeTruthy();
  expect(screen.getByText("14일")).toBeTruthy();
  expect(screen.getByText("14시간")).toBeTruthy();
});

it("기록이 없으면 0을 늘어놓지 않고 캘린더만 보인다", async () => {
  renderHome();

  await screen.findByRole("button", { name: "3월 15일, 기록 0개" });
  expect(screen.queryByText("연속 기록")).toBeNull();
  expect(screen.queryByText("이번 달 읽은 날")).toBeNull();
});

it("날짜를 누르면 그날의 기록을 보이고, 달을 옮기면 그 달을 불러온다", async () => {
  const lastMonth = startOfMonth(subMonths(TODAY, 1));
  renderHome({ logs: [log(TODAY), log(lastMonth)] });

  fireEvent.click(
    await screen.findByRole("button", { name: "3월 15일, 기록 1개" }),
  );
  expect(await screen.findByText("미움받을 용기")).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: "이전 달" }));

  expect(
    await screen.findByRole("button", { name: "2월 1일, 기록 1개" }),
  ).toBeTruthy();
  expect(screen.queryByText("미움받을 용기")).toBeNull();
});

it("쪽수와 시간 목표는 달성량을, 권수 목표는 목표치만 보인다", async () => {
  renderHome({
    logs: [log(TODAY), log(subDays(TODAY, 1))],
    goals: [
      goal(1, "BOOK_COUNT", 3),
      goal(2, "PAGE_COUNT", 120),
      goal(3, "MINUTES", 600),
    ],
  });

  expect(await screen.findByText("60쪽 / 120쪽")).toBeTruthy();
  expect(screen.getByText("2시간 / 10시간")).toBeTruthy();
  expect(screen.getByText("목표 3권")).toBeTruthy();
  expect(screen.getAllByRole("progressbar")).toHaveLength(2);
  // 지표마다 하나씩 다 만들었다.
  expect(screen.queryByRole("button", { name: /목표 추가/ })).toBeNull();
});

it("기록을 불러오지 못하면 0%로 그리지 않고 목표치만 보인다", async () => {
  renderHome({ goals: [goal(2, "PAGE_COUNT", 120)], failLogs: true });

  expect(await screen.findByText("목표 120쪽")).toBeTruthy();
  expect(await screen.findByText(/서버에 연결할 수 없습니다/)).toBeTruthy();
  expect(screen.queryByRole("progressbar")).toBeNull();
});

// 바깥을 눌러도 닫히지 않는 창이라, ESC가 없는 휴대폰에서는 이 버튼뿐이다.
it("목표를 세우다 취소하면 창이 닫힌다", async () => {
  renderHome();

  fireEvent.click(
    await screen.findByRole("button", { name: "이번 달 목표 세우기" }),
  );
  const dialog = await screen.findByRole("dialog");
  fireEvent.click(within(dialog).getByRole("button", { name: "취소" }));

  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});

it("홈에서 만드는 목표는 이번 달로 고정된다", async () => {
  const post = vi.spyOn(apiClient, "post").mockResolvedValue({});
  renderHome({ goals: [goal(1, "BOOK_COUNT", 3)] });

  fireEvent.click(await screen.findByRole("button", { name: "목표 추가" }));
  const dialog = await screen.findByRole("dialog", { name: "3월 목표 세우기" });
  expect(within(dialog).queryByRole("combobox", { name: "기간" })).toBeNull();
  fireEvent.change(within(dialog).getByRole("textbox"), {
    target: { value: "500" },
  });
  fireEvent.click(within(dialog).getByRole("button", { name: "목표 만들기" }));

  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  // 이미 있는 권수 목표를 빼고 첫 지표를 고른다.
  expect(post).toHaveBeenCalledWith("/api/reading-goal", {
    year: 2026,
    month: 3,
    metric: "PAGE_COUNT",
    targetValue: 500,
  });
});
