import { fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import {
  myBookQueryKeys,
  useFetchMyBookDetail,
  type MyBookDetailDTO,
} from "@/entities/my-book";
import { APIError, apiClient } from "@/shared/api";
import { renderWithClient } from "@test/render-hook-with-client";

import { RateMyBook } from "./rate-my-book";

const MY_BOOK: MyBookDetailDTO = {
  id: 7,
  status: "READ",
  rating: 0,
  currentPage: 300,
  totalPage: 300,
  readCount: 1,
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

/** 화면처럼 조회한 책을 넘긴다. 저장하면 캐시가 바뀌어 다시 그려진다. */
function RateFetchedBook() {
  const { data } = useFetchMyBookDetail(7);
  return data ? <RateMyBook myBook={data} /> : <p>불러오는 중</p>;
}

const renderRating = async (myBook: Partial<MyBookDetailDTO> = {}) => {
  vi.spyOn(apiClient, "get").mockResolvedValue({ ...MY_BOOK, ...myBook });
  const result = renderWithClient(<RateFetchedBook />);
  await waitFor(() => expect(screen.queryByText("불러오는 중")).toBeNull());
  return result;
};

const star = (count: number) =>
  screen.getByRole("radio", { name: new RegExp(`^별 ${count}개`) });

afterEach(() => vi.restoreAllMocks());

it("별점만 저장하고, 책 정보와 서재 목록을 갱신한다", async () => {
  const { client } = await renderRating();
  const listKey = myBookQueryKeys.list({}).queryKey;
  client.setQueryData(listKey, []);
  const patch = vi
    .spyOn(apiClient, "patch")
    .mockResolvedValue({ ...MY_BOOK, rating: 4 });

  fireEvent.click(star(4));

  await waitFor(() =>
    expect(client.getQueryState(listKey)?.isInvalidated).toBe(true),
  );
  expect(patch.mock.calls).toEqual([["/api/my-book/7", { rating: 4 }]]);
  expect(star(4).getAttribute("aria-checked")).toBe("true");
});

it("저장하지 못하면 매기기 전으로 돌아가고 이유를 보인다", async () => {
  await renderRating({ rating: 2 });
  vi.spyOn(apiClient, "patch").mockRejectedValue(APIError.network());

  fireEvent.click(star(5));

  expect(await screen.findByText(/서버에 연결할 수 없습니다/)).toBeTruthy();
  expect(star(2).getAttribute("aria-checked")).toBe("true");
  expect(star(5).getAttribute("aria-checked")).toBe("false");
});

it("다 읽지 않은 책은 매긴 별점이 있을 때만 보인다", async () => {
  const { unmount } = await renderRating({ status: "CURRENTLY_READING" });
  expect(screen.queryByRole("radiogroup")).toBeNull();
  unmount();

  await renderRating({ status: "CURRENTLY_READING", rating: 3 });
  expect(star(3).getAttribute("aria-checked")).toBe("true");
});
