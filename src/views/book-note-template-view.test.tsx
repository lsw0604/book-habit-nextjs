import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";

import {
  bookNoteQueryKeys,
  type CustomBookNoteTemplateDTO,
} from "@/entities/book-note";
import {
  keepBookNoteDraft,
  readBookNoteDraft,
  type BookNoteDraft,
} from "@/features/save-book-note";
import { APIError, apiClient } from "@/shared/api";
import { renderWithClient } from "@test/render-hook-with-client";

import {
  CreateBookNoteTemplateView,
  EditBookNoteTemplateView,
} from "./book-note-template-view";

const { replace } = vi.hoisted(() => ({ replace: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));

const LIST_URL = "/api/book-note/custom-templates";

const section = (key: string, label: string) => ({
  key,
  label,
  prompt: "",
  placeholder: "",
  maxLength: 1000,
});

const NOVEL: CustomBookNoteTemplateDTO = {
  id: 12,
  name: "소설 노트",
  description: "",
  sections: [section("c_a", "인물"), section("c_b", "장면")],
};

const DRAFT: BookNoteDraft = {
  myBookId: 7,
  openedNote: null,
  input: { templateId: "ONE_SENTENCE", contents: { summary: "쓰던 글" } },
};

const BOOK = {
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
  book: { title: "데미안", isbn: "1", totalPage: 300 },
  _count: { readingLog: 0 },
};

const serve = (
  list: () => Promise<CustomBookNoteTemplateDTO[]>,
  book: () => Promise<unknown> = async () => BOOK,
) =>
  vi
    .spyOn(apiClient, "get")
    .mockImplementation((url) => (url === LIST_URL ? list() : book()) as never);

const write = (name: string, value: string) =>
  fireEvent.change(screen.getByRole("textbox", { name }), {
    target: { value },
  });

const clickButton = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }));

beforeEach(() => {
  sessionStorage.clear();
  replace.mockClear();
});

const createTemplate = async () => {
  vi.spyOn(apiClient, "post").mockResolvedValue(NOVEL);
  renderWithClient(<CreateBookNoteTemplateView myBookId={7} />);
  write("이름", "소설 노트");
  write("1번째 칸 이름", "인물");
  clickButton("만들기");
  await waitFor(() => expect(replace).toHaveBeenCalled());
};

it("만들면 보관한 노트에서 새 기록법을 고르고 책으로 돌아간다", async () => {
  serve(async () => []);
  keepBookNoteDraft(DRAFT);

  await createTemplate();

  expect(replace.mock.calls).toEqual([["/library/7"]]);
  expect(readBookNoteDraft(7)?.input).toEqual({
    templateId: "CUSTOM:12",
    contents: { summary: "쓰던 글" },
  });
});

it("보관한 노트가 없어도 만들고 돌아간다", async () => {
  serve(async () => []);

  await createTemplate();

  expect(replace.mock.calls).toEqual([["/library/7"]]);
  expect(readBookNoteDraft(7)).toBeNull();
});

it("취소하면 보관한 노트를 그대로 두고 돌아간다", () => {
  serve(async () => []);
  const post = vi.spyOn(apiClient, "post");
  keepBookNoteDraft(DRAFT);

  renderWithClient(<CreateBookNoteTemplateView myBookId={7} />);
  clickButton("취소");

  expect(replace.mock.calls).toEqual([["/library/7"]]);
  expect(post).not.toHaveBeenCalled();
  expect(readBookNoteDraft(7)).toEqual(DRAFT);
});

it("책 정보를 불러오지 못해도 만들 수 있다", async () => {
  serve(
    async () => [],
    async () => {
      throw APIError.network();
    },
  );

  await createTemplate();

  const link = screen.getByRole("link", { name: "책 상세" });
  expect(link.getAttribute("href")).toBe("/library/7");
});

// 서버는 보내지 않은 칸을 기록법에서 뺀다. 옛 목록으로 열면 다른 곳에서 더한 칸이 빠진다.
it("수정은 가지고 있던 목록이 아니라 새로 받은 목록으로 연다", async () => {
  let respond: (list: CustomBookNoteTemplateDTO[]) => void = () => {};
  serve(
    () =>
      new Promise((resolve) => {
        respond = resolve;
      }),
  );
  // 아직 신선한 목록이 있는 상태. 기본 설정이면 다시 받지 않는다.
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  });
  client.setQueryData(bookNoteQueryKeys.customTemplates.queryKey, [NOVEL]);
  render(
    <QueryClientProvider client={client}>
      <EditBookNoteTemplateView myBookId={7} templateId={12} />
    </QueryClientProvider>,
  );

  expect(screen.queryByRole("textbox", { name: "이름" })).toBeNull();
  await act(async () =>
    respond([
      { ...NOVEL, sections: [...NOVEL.sections, section("c_new", "새 칸")] },
    ]),
  );

  expect(
    (
      await screen.findByRole<HTMLInputElement>("textbox", {
        name: "3번째 칸 이름",
      })
    ).value,
  ).toBe("새 칸");
  expect(
    screen.getByText("이 기록법으로 쓴 다른 노트에도 바로 반영돼요."),
  ).toBeTruthy();
});

it("저장하지 않은 글이 있는 칸을 빼면 먼저 묻는다", async () => {
  serve(async () => [NOVEL]);
  const put = vi.spyOn(apiClient, "put");
  keepBookNoteDraft({
    ...DRAFT,
    input: { templateId: "CUSTOM:12", contents: { c_b: "쓰던 글" } },
  });
  renderWithClient(<EditBookNoteTemplateView myBookId={7} templateId={12} />);

  fireEvent.click(await screen.findByRole("button", { name: "2번째 칸 메뉴" }));
  fireEvent.click(await screen.findByRole("button", { name: "빼기" }));
  await waitFor(() =>
    expect(screen.queryByRole("textbox", { name: "2번째 칸 이름" })).toBeNull(),
  );
  clickButton("저장");

  const confirm = within(await screen.findByRole("alertdialog"));
  expect(confirm.getByText(/'장면' 칸에 쓰던 글은/)).toBeTruthy();
  expect(put).not.toHaveBeenCalled();
});

it("지운 기록법이면 안내하고 책으로 돌아갈 길을 준다", async () => {
  serve(async () => []);
  renderWithClient(<EditBookNoteTemplateView myBookId={7} templateId={12} />);

  await screen.findByText("이미 지운 기록법이에요");
  const link = screen.getByRole("link", { name: "책으로 돌아가기" });
  expect(link.getAttribute("href")).toBe("/library/7");
});

it("목록을 못 불러오면 다시 시도하게 하고, 기다리는 동안 지운 기록법이라고 하지 않는다", async () => {
  let respond: (list: CustomBookNoteTemplateDTO[]) => void = () => {};
  const list = vi
    .fn<() => Promise<CustomBookNoteTemplateDTO[]>>()
    .mockRejectedValueOnce(APIError.network())
    .mockReturnValue(
      new Promise((resolve) => {
        respond = resolve;
      }),
    );
  serve(list);
  renderWithClient(<EditBookNoteTemplateView myBookId={7} templateId={12} />);

  await screen.findByText("기록법을 불러오지 못했어요");
  clickButton("다시 시도");

  await screen.findByLabelText("기록법을 불러오는 중");
  expect(screen.queryByText("이미 지운 기록법이에요")).toBeNull();
  await act(async () => respond([NOVEL]));
  await screen.findByRole("textbox", { name: "이름" });
});
