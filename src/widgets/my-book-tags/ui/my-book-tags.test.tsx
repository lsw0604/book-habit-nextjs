import { fireEvent, screen, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import type { MyBookTagDTO } from "@/entities/my-book-tag";
import { APIError, apiClient } from "@/shared/api";
import { renderWithClient } from "@test/render-hook-with-client";

import { MyBookTags } from "./my-book-tags";

/** 연결의 ID(`id`)와 태그의 ID(`tag.id`)를 일부러 다르게 둔다. */
const toTag = (id: number, value: string): MyBookTagDTO => ({
  id,
  myBookId: 7,
  tag: { id: id + 100, value },
  createdAt: "2026-01-03T05:00:00.000Z",
});

const renderTags = () => renderWithClient(<MyBookTags myBookId={7} />);

it("이 책의 태그를 불러와 보이고, 태그가 없어도 붙일 수 있다", async () => {
  const get = vi.spyOn(apiClient, "get").mockResolvedValue([]);
  renderTags();

  expect(
    await screen.findByRole("textbox", { name: "태그 추가" }),
  ).toBeTruthy();
  expect(get).toHaveBeenCalledWith("/api/my-book-tag", {
    params: { myBookId: 7 },
  });
});

it("불러오지 못하면 다시 시도할 수 있다", async () => {
  vi.spyOn(apiClient, "get")
    .mockRejectedValueOnce(APIError.network())
    .mockResolvedValueOnce([toTag(31, "심리학")]);
  renderTags();

  expect(await screen.findByText("태그를 불러오지 못했어요")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "다시 시도" }));

  expect(await screen.findByText("#심리학")).toBeTruthy();
});

it("붙이면 목록에 나타난다", async () => {
  vi.spyOn(apiClient, "get")
    .mockResolvedValueOnce([])
    .mockResolvedValue([toTag(31, "심리학")]);
  const post = vi
    .spyOn(apiClient, "post")
    .mockResolvedValue(toTag(31, "심리학"));
  renderTags();

  fireEvent.change(await screen.findByRole("textbox", { name: "태그 추가" }), {
    target: { value: "심리학" },
  });
  fireEvent.click(screen.getByRole("button", { name: "추가" }));

  expect(await screen.findByText("#심리학")).toBeTruthy();
  expect(post).toHaveBeenCalledWith("/api/my-book-tag", {
    myBookId: 7,
    tagValue: "심리학",
  });
});

it("떼면 목록에서 사라진다", async () => {
  vi.spyOn(apiClient, "get")
    .mockResolvedValueOnce([toTag(31, "심리학"), toTag(32, "철학")])
    .mockResolvedValue([toTag(32, "철학")]);
  const remove = vi.spyOn(apiClient, "delete").mockResolvedValue(undefined);
  renderTags();

  fireEvent.click(
    await screen.findByRole("button", { name: "심리학 태그 제거" }),
  );

  await waitFor(() => expect(screen.queryByText("#심리학")).toBeNull());
  expect(screen.getByText("#철학")).toBeTruthy();
  expect(remove).toHaveBeenCalledWith("/api/my-book-tag/31");
});
