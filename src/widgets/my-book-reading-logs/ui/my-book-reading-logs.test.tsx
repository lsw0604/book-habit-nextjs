import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import type { MyBookDetail } from "@/entities/my-book";
import type { ReadingLogListItemDTO } from "@/entities/reading-log";
import { APIError, apiClient } from "@/shared/api";
import { renderWithClient } from "@test/render-hook-with-client";

import { AddReadingLogButton } from "./add-reading-log-button";
import { MyBookReadingLogs } from "./my-book-reading-logs";

const MY_BOOK = { id: 7, currentPage: 120, totalPage: 300 } as MyBookDetail;

const toItem = (id: number, day: number): ReadingLogListItemDTO => ({
  id,
  myBookId: 7,
  startPage: 10,
  endPage: 30,
  startTime: `2026-01-0${day}T05:00:00.000Z`,
  endTime: `2026-01-0${day}T05:35:00.000Z`,
  readingMinutes: 35,
  date: `2026-01-0${day}T00:00:00.000Z`,
  memo: `메모 ${id}`,
  createdAt: `2026-01-0${day}T05:35:00.000Z`,
  updatedAt: `2026-01-0${day}T05:35:00.000Z`,
  book: { title: "미움받을 용기", thumbnail: null },
});

const toPage = (
  items: ReadingLogListItemDTO[],
  { page = 1, totalPages = 1 } = {},
) => ({
  meta: {
    totalCount: items.length,
    totalPages,
    currentPage: page,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  },
  items,
});

const renderLogs = () =>
  renderWithClient(
    <>
      <AddReadingLogButton myBook={MY_BOOK} />
      <MyBookReadingLogs myBook={MY_BOOK} />
    </>,
  );

it("기록이 없으면 빈 상태를 보여주고, 추가 창은 읽던 쪽에서 시작한다", async () => {
  vi.spyOn(apiClient, "get").mockResolvedValue(toPage([]));
  renderLogs();

  expect(await screen.findByText("아직 독서 기록이 없어요")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "기록 추가" }));

  const dialog = await screen.findByRole("dialog", { name: "독서 기록 추가" });
  expect(
    within(dialog).getByRole<HTMLInputElement>("textbox", { name: "시작 쪽" })
      .value,
  ).toBe("120");
});

it("처음부터 불러오지 못하면 다시 시도할 수 있다", async () => {
  vi.spyOn(apiClient, "get")
    .mockRejectedValueOnce(APIError.network())
    .mockResolvedValueOnce(toPage([toItem(1, 3)]));
  renderLogs();

  expect(
    await screen.findByText("독서 기록을 불러오지 못했어요"),
  ).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "다시 시도" }));

  expect(await screen.findByText("메모 1")).toBeTruthy();
});

it("더 보기가 실패해도 보던 기록은 남고, 다시 눌러 이어 볼 수 있다", async () => {
  vi.spyOn(apiClient, "get")
    .mockResolvedValueOnce(toPage([toItem(2, 4)], { totalPages: 2 }))
    .mockRejectedValueOnce(APIError.network())
    .mockResolvedValueOnce(toPage([toItem(1, 3)], { page: 2, totalPages: 2 }));
  renderLogs();

  fireEvent.click(await screen.findByRole("button", { name: "더 보기" }));

  expect(await screen.findByText(/서버에 연결할 수 없습니다/)).toBeTruthy();
  expect(screen.getByText("메모 2")).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: "더 보기" }));

  expect(await screen.findByText("메모 1")).toBeTruthy();
  expect(screen.getByText("메모 2")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "더 보기" })).toBeNull();
});

it("고른 기록으로 수정 창을 채우고, 저장하면 창을 닫는다", async () => {
  vi.spyOn(apiClient, "get").mockResolvedValue(
    toPage([toItem(2, 4), toItem(1, 3)]),
  );
  const patch = vi.spyOn(apiClient, "patch").mockResolvedValue({});
  renderLogs();

  fireEvent.click(
    await screen.findByRole("button", { name: /^01월 03일 .*기록 수정$/ }),
  );
  const dialog = await screen.findByRole("dialog", { name: "독서 기록 수정" });
  expect(
    within(dialog).getByRole<HTMLTextAreaElement>("textbox", { name: "메모" })
      .value,
  ).toBe("메모 1");

  fireEvent.click(within(dialog).getByRole("button", { name: "저장" }));

  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(patch).toHaveBeenCalledWith("/api/reading-log/1", expect.anything());
});

it("확인을 거쳐 고른 기록을 삭제하고 창을 닫는다", async () => {
  vi.spyOn(apiClient, "get").mockResolvedValue(
    toPage([toItem(2, 4), toItem(1, 3)]),
  );
  const remove = vi.spyOn(apiClient, "delete").mockResolvedValue(undefined);
  renderLogs();

  fireEvent.click(
    await screen.findByRole("button", { name: /^01월 03일 .*기록 삭제$/ }),
  );
  const dialog = await screen.findByRole("alertdialog");
  expect(remove).not.toHaveBeenCalled();

  fireEvent.click(within(dialog).getByRole("button", { name: "삭제" }));

  await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
  expect(remove).toHaveBeenCalledWith("/api/reading-log/1");
});

it("저장하는 동안에는 Escape로 닫히지 않고, 실패하면 안내를 보고 닫을 수 있다", async () => {
  vi.spyOn(apiClient, "get").mockResolvedValue(toPage([toItem(1, 3)]));
  let fail: (error: APIError) => void = () => {};
  vi.spyOn(apiClient, "patch").mockReturnValue(
    new Promise((_resolve, reject) => {
      fail = reject;
    }),
  );
  renderLogs();
  fireEvent.click(await screen.findByRole("button", { name: /기록 수정$/ }));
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
