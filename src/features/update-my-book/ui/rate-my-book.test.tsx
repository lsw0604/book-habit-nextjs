import {
  createEvent,
  fireEvent,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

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

const button = (name: string | RegExp) => screen.getByRole("button", { name });
const spyOnPatch = (saved: Partial<MyBookDetailDTO> = {}) =>
  vi.spyOn(apiClient, "patch").mockResolvedValue({ ...MY_BOOK, ...saved });

/** 마우스나 손가락으로 누른다. 키보드로 누르면 `detail`이 0이다. */
const pointerClick = (element: HTMLElement, timeStamp: number) => {
  const event = createEvent.click(element, { detail: 1 });
  Object.defineProperty(event, "timeStamp", { value: timeStamp });
  fireEvent(element, event);
};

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

it.each(["WANT_TO_READ", "CURRENTLY_READING"] as const)(
  "%s: 별을 누르면 완독과 별점을 요청 하나로 저장하고, 누른 별에 포커스가 남는다",
  async (status) => {
    await renderRating({ status });
    const patch = spyOnPatch({ status: "READ", rating: 4 });

    fireEvent.click(button("다 읽었어요"));
    expect(document.activeElement).toBe(star(1));
    expect(patch).not.toHaveBeenCalled();

    star(4).focus();
    fireEvent.click(star(4));

    await waitFor(() =>
      expect(patch.mock.calls).toEqual([
        ["/api/my-book/7", { status: "READ", rating: 4 }],
      ]),
    );
    expect(star(4).getAttribute("aria-checked")).toBe("true");
    expect(document.activeElement).toBe(star(4));
    expect(screen.queryByRole("button", { name: "취소" })).toBeNull();
  },
);

it("별점 없이 완독하면 상태만 보내고, 나중에 매길 별을 남긴다", async () => {
  const { client } = await renderRating({ status: "CURRENTLY_READING" });
  const patch = spyOnPatch({ status: "READ" });

  fireEvent.click(button("다 읽었어요"));
  button("별점 없이 완독").focus();
  fireEvent.click(button("별점 없이 완독"));

  await waitFor(() =>
    expect(patch.mock.calls).toEqual([["/api/my-book/7", { status: "READ" }]]),
  );
  expect(screen.queryByRole("button", { name: "취소" })).toBeNull();
  expect(document.activeElement).toBe(star(1));

  // 다시 읽기 시작해도, 전에 열었던 별이 저절로 열리지 않는다.
  await client.invalidateQueries();
  expect(
    await screen.findByRole("button", { name: "다 읽었어요" }),
  ).toBeTruthy();
  expect(screen.queryByRole("radiogroup")).toBeNull();
});

it.each([0, 4])(
  "별점 %i: 더블클릭의 두 번째 클릭으로는 완독하지 않는다",
  async (rating) => {
    await renderRating({ status: "CURRENTLY_READING", rating });
    const patch = spyOnPatch({ status: "READ", rating: 2 });

    pointerClick(button("다 읽었어요"), 1000);
    pointerClick(star(2), 1200);
    pointerClick(button(/완독$/), 1200);
    // 막히지 않았다면 여기서 먼저 간 요청이 드러난다.
    pointerClick(star(2), 1600);

    await waitFor(() =>
      expect(patch.mock.calls).toEqual([
        ["/api/my-book/7", { status: "READ", rating: 2 }],
      ]),
    );
  },
);

it("Enter를 누르고 있어도 열린 별이 이어서 눌리지 않는다", async () => {
  await renderRating({ status: "CURRENTLY_READING" });
  fireEvent.click(button("다 읽었어요"));

  expect(fireEvent.keyDown(star(1), { key: "Enter", repeat: true })).toBe(
    false,
  );
  expect(fireEvent.keyDown(star(1), { key: "Enter" })).toBe(true);
});

it.each([
  ["취소", () => fireEvent.click(button("취소"))],
  ["Esc", () => fireEvent.keyDown(star(1), { key: "Escape" })],
])("%s로 닫으면 저장하지 않고 버튼으로 돌아간다", async (_name, close) => {
  await renderRating({ status: "CURRENTLY_READING" });
  const patch = spyOnPatch();

  fireEvent.click(button("다 읽었어요"));
  close();

  expect(screen.queryByRole("radiogroup")).toBeNull();
  expect(document.activeElement).toBe(button("다 읽었어요"));
  expect(patch).not.toHaveBeenCalled();
});

it("완독을 저장하지 못하면 별이 열린 채 이유를 보이고, 취소하면 이유도 사라진다", async () => {
  await renderRating({ status: "CURRENTLY_READING" });
  let fail = () => {};
  vi.spyOn(apiClient, "patch").mockReturnValue(
    new Promise((_, reject) => {
      fail = () => reject(APIError.network());
    }),
  );

  fireEvent.click(button("다 읽었어요"));
  fireEvent.click(star(5));
  // 응답을 기다리는 동안에는 완독으로 보인다. 그 뒤에 실패해도 별이 열려 있어야 한다.
  await waitFor(() =>
    expect(star(5).getAttribute("aria-checked")).toBe("true"),
  );
  fail();

  expect(await screen.findByText(/서버에 연결할 수 없습니다/)).toBeTruthy();
  expect(star(5).getAttribute("aria-checked")).toBe("false");

  fireEvent.click(button("취소"));
  await waitFor(() =>
    expect(screen.queryByText(/서버에 연결할 수 없습니다/)).toBeNull(),
  );
  expect(button("다 읽었어요")).toBeTruthy();
});

describe("다시 읽는 책", () => {
  const REREADING = { status: "CURRENTLY_READING", rating: 4 } as const;

  it("예전 별점을 고치면 별점만 저장한다", async () => {
    await renderRating(REREADING);
    const patch = spyOnPatch({ ...REREADING, rating: 5 });

    fireEvent.click(star(5));

    await waitFor(() =>
      expect(patch.mock.calls).toEqual([["/api/my-book/7", { rating: 5 }]]),
    );
    expect(button("다 읽었어요")).toBeTruthy();
  });

  it("빈 별이 열려 예전과 같은 별점으로도 완독할 수 있다", async () => {
    await renderRating(REREADING);
    const patch = spyOnPatch({ status: "READ", rating: 4 });

    fireEvent.click(button("다 읽었어요"));
    expect(screen.getAllByRole("radiogroup")).toHaveLength(1);
    expect(screen.queryByRole("radio", { checked: true })).toBeNull();
    fireEvent.click(star(4));

    await waitFor(() =>
      expect(patch.mock.calls).toEqual([
        ["/api/my-book/7", { status: "READ", rating: 4 }],
      ]),
    );
  });

  it("별점 그대로 완독하면 상태만 보내고 예전 별점이 남는다", async () => {
    await renderRating(REREADING);
    const patch = spyOnPatch({ status: "READ", rating: 4 });

    fireEvent.click(button("다 읽었어요"));
    fireEvent.click(button("별점 그대로 완독"));

    await waitFor(() =>
      expect(patch.mock.calls).toEqual([
        ["/api/my-book/7", { status: "READ" }],
      ]),
    );
    expect(star(4).getAttribute("aria-checked")).toBe("true");
    expect(document.activeElement).toBe(star(4));
  });

  it("별점을 고치지 못한 뒤 별을 열면 예전 오류를 지운다", async () => {
    await renderRating(REREADING);
    vi.spyOn(apiClient, "patch").mockRejectedValue(APIError.network());
    fireEvent.click(star(5));
    await screen.findByText(/서버에 연결할 수 없습니다/);

    fireEvent.click(button("다 읽었어요"));

    await waitFor(() =>
      expect(screen.queryByText(/서버에 연결할 수 없습니다/)).toBeNull(),
    );
  });
});

it("완독한 책의 별점을 지우면 별점만 지우고 완독은 남는다", async () => {
  await renderRating({ rating: 4 });
  const patch = spyOnPatch({ rating: 0 });

  fireEvent.click(button("별점 지우기"));

  await waitFor(() =>
    expect(patch.mock.calls).toEqual([["/api/my-book/7", { rating: 0 }]]),
  );
  expect(screen.queryByRole("button", { name: "다 읽었어요" })).toBeNull();
});
