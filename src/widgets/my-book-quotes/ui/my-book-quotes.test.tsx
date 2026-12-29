import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import type { MyBookDetail } from "@/entities/my-book";
import type { QuoteDTO } from "@/entities/quote";
import { APIError, apiClient } from "@/shared/api";
import { renderWithClient } from "@test/render-hook-with-client";

import { MyBookQuotes } from "./my-book-quotes";

const MY_BOOK = { id: 7, currentPage: 120, totalPage: 300 } as MyBookDetail;

const toQuote = (id: number, page: number): QuoteDTO => ({
  id,
  myBookId: 7,
  page,
  content: `문장 ${id}`,
  createdAt: "2026-01-03T05:00:00.000Z",
});

const renderQuotes = () => renderWithClient(<MyBookQuotes myBook={MY_BOOK} />);

it("그 책의 인용구를 서버가 준 순서 그대로 보인다", async () => {
  const get = vi
    .spyOn(apiClient, "get")
    .mockResolvedValue([toQuote(5, 10), toQuote(2, 42), toQuote(9, 42)]);
  renderQuotes();

  await screen.findByText("문장 5");
  expect(screen.getAllByText(/^문장 /).map((el) => el.textContent)).toEqual([
    "문장 5",
    "문장 2",
    "문장 9",
  ]);
  expect(get).toHaveBeenCalledWith("/api/quote", { params: { myBookId: 7 } });
});

it("없으면 빈 상태를 보이고, 추가하면 창이 닫히고 목록에 나온다", async () => {
  vi.spyOn(apiClient, "get")
    .mockResolvedValueOnce([])
    .mockResolvedValue([toQuote(1, 120)]);
  vi.spyOn(apiClient, "post").mockResolvedValue(toQuote(1, 120));
  renderQuotes();

  await screen.findByText("아직 남긴 인용구가 없어요");
  fireEvent.click(screen.getByRole("button", { name: "인용구 추가" }));
  const dialog = await screen.findByRole("dialog", { name: "인용구 추가" });
  fireEvent.change(within(dialog).getByLabelText("문장"), {
    target: { value: "문장 1" },
  });
  fireEvent.click(within(dialog).getByRole("button", { name: "저장" }));

  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(await screen.findByText("문장 1")).toBeTruthy();
});

it("고른 인용구를 고치거나 지운다", async () => {
  vi.spyOn(apiClient, "get").mockResolvedValue([
    toQuote(5, 10),
    toQuote(2, 42),
  ]);
  renderQuotes();

  fireEvent.click(
    await screen.findByRole("button", { name: "42쪽 인용구 수정" }),
  );
  const dialog = await screen.findByRole("dialog", { name: "인용구 수정" });
  expect(within(dialog).getByLabelText<HTMLTextAreaElement>("문장").value).toBe(
    "문장 2",
  );
  fireEvent.click(within(dialog).getByRole("button", { name: "취소" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

  fireEvent.click(screen.getByRole("button", { name: "10쪽 인용구 삭제" }));
  expect(
    within(await screen.findByRole("alertdialog")).getByText("문장 5"),
  ).toBeTruthy();
});

it("불러오지 못하면 다시 시도할 수 있다", async () => {
  vi.spyOn(apiClient, "get")
    .mockRejectedValueOnce(APIError.network())
    .mockResolvedValueOnce([toQuote(5, 10)]);
  renderQuotes();

  await screen.findByText("인용구를 불러오지 못했어요");
  fireEvent.click(screen.getByRole("button", { name: "다시 시도" }));

  expect(await screen.findByText("문장 5")).toBeTruthy();
});
