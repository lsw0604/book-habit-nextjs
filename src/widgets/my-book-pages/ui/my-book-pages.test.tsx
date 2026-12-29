import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import type { MyBookDetail } from "@/entities/my-book";
import type { QuoteDTO } from "@/entities/quote";
import type { ReadingLogListItemDTO } from "@/entities/reading-log";
import { APIError, apiClient } from "@/shared/api";
import { renderWithClient } from "@test/render-hook-with-client";

import { MyBookPages } from "./my-book-pages";

const MY_BOOK = { id: 7, currentPage: 120, totalPage: 300 } as MyBookDetail;

const toLog = (
  id: number,
  day: number,
  startPage: number,
  endPage: number,
): ReadingLogListItemDTO => ({
  id,
  myBookId: 7,
  startPage,
  endPage,
  startTime: `2026-01-0${day}T05:00:00.000Z`,
  endTime: `2026-01-0${day}T05:35:00.000Z`,
  readingMinutes: 35,
  date: `2026-01-0${day}T00:00:00.000Z`,
  memo: `메모 ${id}`,
  createdAt: `2026-01-0${day}T05:35:00.000Z`,
  updatedAt: `2026-01-0${day}T05:35:00.000Z`,
  book: { title: "미움받을 용기", thumbnail: null },
});

const toQuote = (id: number, page: number): QuoteDTO => ({
  id,
  myBookId: 7,
  page,
  content: `문장 ${id}`,
  createdAt: "2026-01-03T05:00:00.000Z",
});

interface Server {
  logs: ReadingLogListItemDTO[] | "실패";
  quotes: QuoteDTO[] | "실패" | "대기";
}

/** 응답을 도중에 바꿀 수 있게 `server`를 그대로 읽는다. */
const renderPages = (server: Server) => {
  vi.spyOn(apiClient, "get").mockImplementation(async (url) => {
    const isQuote = url === "/api/quote";
    const answer = isQuote ? server.quotes : server.logs;
    if (answer === "실패") throw APIError.network();
    if (answer === "대기") return new Promise<never>(() => {});
    return (
      isQuote ? answer : { meta: { hasNextPage: false }, items: answer }
    ) as never;
  });
  renderWithClient(<MyBookPages myBook={MY_BOOK} />);
};

/** 이름은 `기록이나 인용구 이름 + 메뉴`다. */
const chooseFromMenu = async (name: string, action: "수정" | "삭제") => {
  fireEvent.click(await screen.findByRole("button", { name: `${name} 메뉴` }));
  const menu = await screen.findByRole("dialog", { name });
  fireEvent.click(within(menu).getByRole("button", { name: action }));
  await waitFor(() =>
    expect(screen.queryByRole("dialog", { name })).toBeNull(),
  );
};

// 해가 바뀌면 버튼 이름에 연도가 붙는다. 오늘을 고정해 테스트가 해를 타지 않게 한다.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(2026, 2, 15, 10) });
});

afterEach(() => {
  vi.useRealTimers();
});

it("기록과 인용구를 쪽 순서로 보이고 메모를 자르지 않는다", async () => {
  renderPages({
    logs: [toLog(2, 4, 42, 96), toLog(1, 3, 10, 42)],
    quotes: [toQuote(1, 42), toQuote(2, 84)],
  });

  const memo = await screen.findByText("메모 1");
  expect(memo.className).not.toMatch(/line-clamp|truncate/);
  expect(
    screen.getAllByRole("listitem").map((item) => item.textContent),
  ).toEqual([
    "10쪽01월 03일 토요일, 42쪽까지 35분메모 1",
    "42쪽01월 04일 일요일, 96쪽까지 35분메모 2",
    "42쪽문장 1",
    "84쪽문장 2",
  ]);
});

it("아무것도 없으면 기록 추가를 권하고, 추가 창은 읽던 쪽에서 시작한다", async () => {
  renderPages({ logs: [], quotes: [] });

  expect(await screen.findByText("아직 남긴 기록이 없어요")).toBeTruthy();
  expect(
    screen.getByText("읽은 만큼 적어 두면 쪽 순서대로 모여요."),
  ).toBeTruthy();
  expect(screen.getByRole("button", { name: "인용구 추가" })).toBeTruthy();

  // 버튼이 둘이면 여기서 실패한다.
  fireEvent.click(screen.getByRole("button", { name: "기록 추가" }));

  const dialog = await screen.findByRole("dialog", { name: "독서 기록 추가" });
  expect(
    within(dialog).getByRole<HTMLInputElement>("textbox", { name: "시작 쪽" })
      .value,
  ).toBe("120");
});

it("인용구를 추가하면 창이 닫히고 목록에 나온다", async () => {
  const server: Server = { logs: [toLog(1, 3, 10, 30)], quotes: [] };
  renderPages(server);
  vi.spyOn(apiClient, "post").mockImplementation(async () => {
    server.quotes = [toQuote(1, 120)];
    return toQuote(1, 120) as never;
  });

  await screen.findByText("메모 1");
  fireEvent.click(screen.getByRole("button", { name: "인용구 추가" }));
  const dialog = await screen.findByRole("dialog", { name: "인용구 추가" });
  fireEvent.change(within(dialog).getByLabelText("문장"), {
    target: { value: "문장 1" },
  });
  fireEvent.click(within(dialog).getByRole("button", { name: "저장" }));

  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(await screen.findByText("문장 1")).toBeTruthy();
});

it("id가 같은 기록과 인용구 가운데 고른 것을 고친다", async () => {
  renderPages({ logs: [toLog(1, 3, 10, 30)], quotes: [toQuote(1, 42)] });

  await chooseFromMenu("42쪽 인용구", "수정");
  const quoteDialog = await screen.findByRole("dialog", {
    name: "인용구 수정",
  });
  expect(
    within(quoteDialog).getByLabelText<HTMLTextAreaElement>("문장").value,
  ).toBe("문장 1");
  fireEvent.click(within(quoteDialog).getByRole("button", { name: "취소" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

  await chooseFromMenu("01월 03일 10~30쪽 기록", "수정");
  const logDialog = await screen.findByRole("dialog", {
    name: "독서 기록 수정",
  });
  expect(
    within(logDialog).getByRole<HTMLTextAreaElement>("textbox", {
      name: "메모 선택",
    }).value,
  ).toBe("메모 1");
});

it("확인을 거쳐 고른 기록을 지운다", async () => {
  renderPages({ logs: [toLog(1, 3, 10, 30)], quotes: [toQuote(1, 42)] });
  const remove = vi.spyOn(apiClient, "delete").mockResolvedValue(undefined);

  await chooseFromMenu("01월 03일 10~30쪽 기록", "삭제");
  const dialog = await screen.findByRole("alertdialog");
  expect(remove).not.toHaveBeenCalled();

  fireEvent.click(within(dialog).getByRole("button", { name: "삭제" }));

  await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
  expect(remove).toHaveBeenCalledWith("/api/reading-log/1");
});

it("기록을 고쳐 저장하면 창이 닫히고 고친 글이 보인다", async () => {
  const server: Server = { logs: [toLog(1, 3, 10, 30)], quotes: [] };
  renderPages(server);
  vi.spyOn(apiClient, "patch").mockImplementation(async () => {
    server.logs = [{ ...toLog(1, 3, 10, 30), memo: "고친 메모" }];
    return {} as never;
  });

  await chooseFromMenu("01월 03일 10~30쪽 기록", "수정");
  const dialog = await screen.findByRole("dialog", { name: "독서 기록 수정" });
  fireEvent.click(within(dialog).getByRole("button", { name: "저장" }));

  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(await screen.findByText("고친 메모")).toBeTruthy();
});

it("고른 인용구를 확인하고 지우면 목록에서 사라진다", async () => {
  const server: Server = {
    logs: [],
    quotes: [toQuote(1, 42), toQuote(2, 84)],
  };
  renderPages(server);
  const remove = vi.spyOn(apiClient, "delete").mockImplementation(async () => {
    server.quotes = [toQuote(1, 42)];
    return undefined as never;
  });

  await chooseFromMenu("84쪽 인용구", "삭제");
  const dialog = await screen.findByRole("alertdialog");
  expect(within(dialog).getByText("문장 2")).toBeTruthy();
  fireEvent.click(within(dialog).getByRole("button", { name: "삭제" }));

  await waitFor(() => expect(screen.queryByText("문장 2")).toBeNull());
  expect(remove).toHaveBeenCalledWith("/api/quote/2");
  expect(screen.getByText("문장 1")).toBeTruthy();
});

it("저장하는 동안에는 Escape로 닫히지 않고, 실패하면 안내를 보고 닫을 수 있다", async () => {
  renderPages({ logs: [toLog(1, 3, 10, 30)], quotes: [] });
  let fail: (error: APIError) => void = () => {};
  vi.spyOn(apiClient, "patch").mockReturnValue(
    new Promise((_resolve, reject) => {
      fail = reject;
    }),
  );
  await chooseFromMenu("01월 03일 10~30쪽 기록", "수정");
  const dialog = await screen.findByRole("dialog");
  fireEvent.click(within(dialog).getByRole("button", { name: "저장" }));
  await within(dialog).findByRole("button", { name: "저장 중…" });

  fireEvent.keyDown(dialog, { key: "Escape" });
  fail(APIError.network());

  expect(
    await within(dialog).findByText(/서버에 연결할 수 없습니다/),
  ).toBeTruthy();

  fireEvent.keyDown(dialog, { key: "Escape" });
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});

it("인용구만 못 불러오면 알리고 기록을 보인다", async () => {
  const server: Server = { logs: [toLog(1, 3, 10, 30)], quotes: "실패" };
  renderPages(server);

  expect((await screen.findByRole("alert")).textContent).toBe(
    "인용구를 불러오지 못했어요. 지금은 기록만 보여요.",
  );
  expect(screen.getByText("메모 1")).toBeTruthy();

  server.quotes = [toQuote(1, 42)];
  fireEvent.click(screen.getByRole("button", { name: "다시 시도" }));

  expect(await screen.findByText("문장 1")).toBeTruthy();
  expect(screen.queryByRole("alert")).toBeNull();
});

it("다시 불러오는 동안에는 실패했다고 하지 않는다", async () => {
  const server: Server = { logs: [toLog(1, 3, 10, 30)], quotes: "실패" };
  renderPages(server);
  await screen.findByRole("alert");

  server.quotes = "대기";
  fireEvent.click(screen.getByRole("button", { name: "다시 시도" }));

  expect(
    await screen.findByText(
      "인용구를 다시 불러오는 중이에요. 지금은 기록만 보여요.",
    ),
  ).toBeTruthy();
  expect(screen.queryByRole("alert")).toBeNull();
});

it("기록이 없고 인용구를 못 불러왔으면 비었다고 하지 않는다", async () => {
  renderPages({ logs: [], quotes: "실패" });

  expect((await screen.findByRole("alert")).textContent).toBe(
    "인용구를 불러오지 못했어요.",
  );
  expect(screen.queryByText("아직 남긴 기록이 없어요")).toBeNull();
});

it("둘 다 못 불러오면 다시 시도할 수 있다", async () => {
  const server: Server = { logs: "실패", quotes: "실패" };
  renderPages(server);

  expect(
    await screen.findByText("기록과 인용구를 불러오지 못했어요"),
  ).toBeTruthy();

  server.logs = [toLog(1, 3, 10, 30)];
  server.quotes = [];
  fireEvent.click(screen.getByRole("button", { name: "다시 시도" }));

  expect(await screen.findByText("메모 1")).toBeTruthy();
});
