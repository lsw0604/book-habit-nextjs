import { act, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { MyBookTag } from "@/entities/my-book-tag";
import type { TagDTO } from "@/entities/tag";
import { APIError, apiClient } from "@/shared/api";
import { renderWithClient } from "@test/render-hook-with-client";

import { ManageMyBookTag } from "./manage-my-book-tag";

/** 연결의 ID(`id`)와 태그의 ID(`tagId`)를 일부러 다르게 둔다. */
const TAGS: MyBookTag[] = [
  { id: 31, myBookId: 7, tagId: 3, value: "심리학" },
  { id: 32, myBookId: 7, tagId: 12, value: "자기계발" },
];

const SUGGESTIONS: TagDTO[] = [
  { id: 3, value: "심리학" },
  { id: 40, value: "심리 상담" },
];

const DEBOUNCE_MS = 300;

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

const renderTags = (tags: MyBookTag[] = TAGS) =>
  renderWithClient(<ManageMyBookTag myBookId={7} tags={tags} />);

const input = () =>
  screen.getByRole<HTMLInputElement>("textbox", { name: "태그 추가" });

const type = (value: string) =>
  fireEvent.change(input(), { target: { value } });

const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

/** 요청이 끝나고 화면에 반영될 때까지. TanStack Query는 결과를 다음 타이머에 알린다. */
const settle = () => wait(10);

/** 입력하고 추천이 나올 때까지 기다린다. */
const search = async (value: string) => {
  type(value);
  await wait(DEBOUNCE_MS);
  await settle();
};

const submit = async () => {
  fireEvent.click(screen.getByRole("button", { name: "추가" }));
  await settle();
};

const suggestionList = () => screen.queryByRole("list", { name: "추천 태그" });

const suggestionNames = () => {
  const list = suggestionList();
  return list
    ? within(list)
        .getAllByRole("button")
        .map((button) => button.textContent)
    : [];
};

const removeButton = (value: string) =>
  screen.getByRole<HTMLButtonElement>("button", { name: `${value} 태그 제거` });

/** jsdom은 Enter로 폼을 제출하지 않는다. 막지 않은 Enter만 제출로 이어지는 것을 흉내 낸다. */
const pressEnter = async (init: { isComposing: boolean; keyCode?: number }) => {
  const isAllowed = fireEvent.keyDown(input(), { key: "Enter", ...init });
  if (isAllowed) fireEvent.submit(input());
  await settle();
};

const conflict = () =>
  new APIError("이미 등록된 태그입니다.", "server", 409);

describe("추천", () => {
  it("입력이 300ms 멈춘 뒤에 공백을 지운 값으로 한 번만 조회한다", async () => {
    const get = vi.spyOn(apiClient, "get").mockResolvedValue(SUGGESTIONS);
    renderTags();

    type("심");
    await wait(DEBOUNCE_MS - 1);
    type(" 심리 ");
    await wait(DEBOUNCE_MS - 1);
    expect(get).not.toHaveBeenCalled();

    await wait(1);
    expect(get).toHaveBeenCalledTimes(1);
    expect(get).toHaveBeenCalledWith("/api/tag", {
      params: { query: "심리" },
    });
  });

  it("검색어가 비면 조회하지 않는다", async () => {
    const get = vi.spyOn(apiClient, "get").mockResolvedValue(SUGGESTIONS);
    renderTags();

    await wait(DEBOUNCE_MS);
    await search("   ");
    expect(get).not.toHaveBeenCalled();

    type("심리");
    await search("");
    expect(get).not.toHaveBeenCalled();
  });

  it("지우면 추천이 바로 사라지고, 이어서 입력해도 멈추기 전에는 조회하지 않는다", async () => {
    const get = vi.spyOn(apiClient, "get").mockResolvedValue(SUGGESTIONS);
    renderTags();
    await search("심리");
    expect(suggestionList()).toBeTruthy();

    type("");
    expect(suggestionList()).toBeNull();

    type("철");
    await wait(DEBOUNCE_MS - 1);
    expect(suggestionList()).toBeNull();
    expect(get).toHaveBeenCalledTimes(1);
  });

  it("이미 붙인 태그는 추천에서 뺀다", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue(SUGGESTIONS);
    renderTags();

    await search("심리");

    expect(suggestionNames()).toEqual(["#심리 상담"]);
  });

  it("추천이 모두 붙인 태그면 목록을 그리지 않는다", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue([SUGGESTIONS[0]]);
    renderTags();

    await search("심리");

    expect(suggestionList()).toBeNull();
  });

  it("추천을 누르면 그 값을 바로 붙이고 입력칸을 비운다", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue(SUGGESTIONS);
    const post = vi.spyOn(apiClient, "post").mockResolvedValue({});
    renderTags();

    await search("심리");
    fireEvent.click(screen.getByRole("button", { name: "#심리 상담" }));
    await settle();

    expect(post).toHaveBeenCalledTimes(1);
    expect(post).toHaveBeenCalledWith("/api/my-book-tag", {
      myBookId: 7,
      tagValue: "심리 상담",
    });
    expect(input().value).toBe("");
    expect(document.activeElement).toBe(input());
    expect(suggestionList()).toBeNull();
  });

  it("조회가 실패하면 추천만 사라지고 직접 입력해 붙일 수 있다", async () => {
    vi.spyOn(apiClient, "get").mockRejectedValue(APIError.network());
    const post = vi.spyOn(apiClient, "post").mockResolvedValue({});
    renderTags();

    await search("철학");
    expect(suggestionList()).toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();

    await submit();
    expect(post).toHaveBeenCalledWith("/api/my-book-tag", {
      myBookId: 7,
      tagValue: "철학",
    });
  });
});

describe("추가", () => {
  beforeEach(() => {
    vi.spyOn(apiClient, "get").mockResolvedValue([]);
  });

  it("앞뒤 공백을 지워 보내고, 성공하면 입력칸을 비운다", async () => {
    const post = vi.spyOn(apiClient, "post").mockResolvedValue({});
    renderTags([]);

    type(" 심리학 ");
    await submit();

    expect(post).toHaveBeenCalledWith("/api/my-book-tag", {
      myBookId: 7,
      tagValue: "심리학",
    });
    expect(input().value).toBe("");
  });

  it("공백만 있으면 안내하고 요청하지 않는다", async () => {
    const post = vi.spyOn(apiClient, "post").mockResolvedValue({});
    renderTags();

    type("   ");
    await submit();

    expect(screen.getByText("태그를 입력해주세요.")).toBeTruthy();
    expect(post).not.toHaveBeenCalled();
  });

  it("한글을 조합하는 중에 누른 Enter로는 요청하지 않는다", async () => {
    const post = vi.spyOn(apiClient, "post").mockResolvedValue({});
    renderTags();
    type("철학");

    await pressEnter({ isComposing: true });
    expect(post).not.toHaveBeenCalled();

    await pressEnter({ isComposing: false });
    expect(post).toHaveBeenCalledTimes(1);
  });

  // Safari는 조합을 끝낸 뒤에 keydown을 보내 `isComposing`이 false다. keyCode만 229로 남는다.
  it("Safari에서 조합을 끝내는 Enter로는 요청하지 않는다", async () => {
    const post = vi.spyOn(apiClient, "post").mockResolvedValue({});
    renderTags();
    type("철학");

    await pressEnter({ isComposing: false, keyCode: 229 });
    expect(post).not.toHaveBeenCalled();

    await pressEnter({ isComposing: false, keyCode: 13 });
    expect(post).toHaveBeenCalledTimes(1);
  });

  it("이미 붙였다는 안내는 그 태그를 떼면 사라지고 입력값은 남는다", async () => {
    vi.spyOn(apiClient, "post").mockRejectedValue(conflict());
    const { rerender } = renderTags();
    type("심리학");
    await submit();
    expect(screen.getByText("이미 붙인 태그예요.")).toBeTruthy();

    rerender(<ManageMyBookTag myBookId={7} tags={[TAGS[1]]} />);

    expect(screen.queryByText("이미 붙인 태그예요.")).toBeNull();
    expect(input().value).toBe("심리학");
  });

  it("이미 붙인 태그(409)면 정한 문구를 보여주고 입력값을 남긴다", async () => {
    vi.spyOn(apiClient, "post").mockRejectedValue(conflict());
    renderTags();

    type("심리학");
    await submit();

    expect(screen.getByText("이미 붙인 태그예요.")).toBeTruthy();
    expect(input().value).toBe("심리학");

    type("심리");
    expect(screen.queryByText("이미 붙인 태그예요.")).toBeNull();
  });

  it("다른 서버 오류는 원문 대신 안내를 보여주고 다시 추가할 수 있다", async () => {
    const post = vi
      .spyOn(apiClient, "post")
      .mockRejectedValueOnce(
        new APIError("tagValue must be a string", "server", 400),
      )
      .mockResolvedValueOnce({});
    renderTags();

    type("철학");
    await submit();
    expect(screen.getByText("잠시 후 다시 시도해 주세요.")).toBeTruthy();
    expect(screen.queryByText(/must be a string/)).toBeNull();

    await submit();
    expect(post).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("취소된 요청은 오류로 보여주지 않는다", async () => {
    vi.spyOn(apiClient, "post").mockRejectedValue(APIError.canceled());
    renderTags();

    type("철학");
    await submit();

    expect(screen.queryByRole("alert")).toBeNull();
    expect(input().value).toBe("철학");
  });

  it("추가를 연달아 눌러도 요청은 한 번이다", async () => {
    const post = vi
      .spyOn(apiClient, "post")
      .mockReturnValue(new Promise(() => {}));
    renderTags();
    type("철학");

    act(() => {
      const button = screen.getByRole("button", { name: "추가" });
      button.click();
      button.click();
    });
    await settle();

    expect(
      screen.getByRole<HTMLButtonElement>("button", { name: "추가 중…" })
        .disabled,
    ).toBe(true);
    expect(post).toHaveBeenCalledTimes(1);
  });

  it("추천을 연달아 눌러도 요청은 한 번이다", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue(SUGGESTIONS);
    const post = vi
      .spyOn(apiClient, "post")
      .mockReturnValue(new Promise(() => {}));
    renderTags();
    await search("심리");

    act(() => {
      const button = screen.getByRole("button", { name: "#심리 상담" });
      button.click();
      button.click();
    });
    await settle();

    expect(post).toHaveBeenCalledTimes(1);
  });
});

describe("제거", () => {
  it("태그가 아니라 연결의 ID로 요청한다", async () => {
    const remove = vi.spyOn(apiClient, "delete").mockResolvedValue(undefined);
    renderTags();

    fireEvent.click(removeButton("심리학"));
    await settle();

    expect(remove).toHaveBeenCalledTimes(1);
    expect(remove).toHaveBeenCalledWith("/api/my-book-tag/31");
  });

  it("제거를 연달아 눌러도 요청은 한 번이다", async () => {
    const remove = vi
      .spyOn(apiClient, "delete")
      .mockReturnValue(new Promise(() => {}));
    renderTags();

    act(() => {
      const button = removeButton("심리학");
      button.click();
      button.click();
    });
    await settle();

    expect(remove).toHaveBeenCalledTimes(1);
  });

  // 성공해도 목록은 재조회가 끝난 뒤에 바뀐다. 그 사이에 또 누르면 404가 난다.
  it("성공한 뒤 목록이 바뀌기 전에 다시 눌러도 또 요청하지 않는다", async () => {
    const remove = vi.spyOn(apiClient, "delete").mockResolvedValue(undefined);
    renderTags();

    fireEvent.click(removeButton("심리학"));
    await settle();
    expect(removeButton("심리학").disabled).toBe(true);
    fireEvent.click(removeButton("심리학"));
    await settle();
    expect(remove).toHaveBeenCalledTimes(1);

    fireEvent.click(removeButton("자기계발"));
    await settle();
    expect(remove).toHaveBeenLastCalledWith("/api/my-book-tag/32");
  });

  it("실패하면 목록 아래에 안내하고 다시 제거할 수 있다", async () => {
    const remove = vi
      .spyOn(apiClient, "delete")
      .mockRejectedValueOnce(APIError.network())
      .mockResolvedValueOnce(undefined);
    renderTags();

    fireEvent.click(removeButton("심리학"));
    await settle();
    expect(screen.getByText(/서버에 연결할 수 없습니다/)).toBeTruthy();

    fireEvent.click(removeButton("심리학"));
    await settle();
    expect(remove).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("alert")).toBeNull();
  });
});

it("붙인 태그가 없으면 목록 없이 입력칸만 보여준다", () => {
  renderTags([]);

  expect(screen.queryByRole("list", { name: "태그" })).toBeNull();
  expect(input()).toBeTruthy();
});
