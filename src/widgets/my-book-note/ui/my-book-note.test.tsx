import {
  act,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { Fragment, StrictMode } from "react";
import { beforeEach, expect, it, vi } from "vitest";

import {
  bookNoteQueryKeys,
  type BookNoteDTO,
  type BookNoteTemplateDTO,
  type CustomBookNoteTemplateDTO,
} from "@/entities/book-note";
import type { QuoteDTO } from "@/entities/quote";
import type { ReadingLogListItemDTO } from "@/entities/reading-log";
import {
  keepBookNoteDraft,
  readBookNoteDraft,
  type BookNoteDraft,
} from "@/features/save-book-note";
import { APIError, apiClient } from "@/shared/api";
import { renderWithClient } from "@test/render-hook-with-client";

import { MyBookNote } from "./my-book-note";

const { push } = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

const NOTE_URL = "/api/book-note/by-my-book/7";
const CUSTOM_URL = "/api/book-note/custom-templates";
const NOTE_KEY = bookNoteQueryKeys.byMyBook(7).queryKey;

const section = (key: string, label: string) => ({
  key,
  label,
  prompt: `${label} 질문`,
  placeholder: "",
  maxLength: 1000,
});

const written = (
  key: string,
  label: string,
  content: string,
  removed = false,
) => ({ ...section(key, label), content, removed, updatedAt: null });

/** 권하는 기록법이 첫 번째가 아니어야 "첫 번째를 고른 것"과 구분된다. */
const TEMPLATES: BookNoteTemplateDTO[] = [
  {
    template: "FREE",
    name: "자유 노트",
    description: "자유롭게 적어요.",
    recommended: false,
    sections: [section("body", "노트")],
  },
  {
    template: "ONE_SENTENCE",
    name: "한 문장 정리",
    description: "한 문장으로 줄여요.",
    recommended: true,
    sections: [section("summary", "한 문장"), section("reason", "이유")],
  },
];

const toNote = (summary: string, reason: string): BookNoteDTO => ({
  myBookId: 7,
  template: "ONE_SENTENCE",
  customTemplate: null,
  sections: [
    written("summary", "한 문장", summary),
    written("reason", "이유", reason),
  ],
  createdAt: "2026-01-03T05:00:00.000Z",
  updatedAt: "2026-01-03T05:00:00.000Z",
});

const toQuote = (id: number, page: number, content: string): QuoteDTO => ({
  id,
  myBookId: 7,
  page,
  content,
  createdAt: "2026-01-03T05:00:00.000Z",
});

const toLog = (
  id: number,
  day: number,
  memo: string | null,
): ReadingLogListItemDTO => ({
  id,
  myBookId: 7,
  startPage: 1,
  endPage: 5,
  startTime: `2026-01-0${day}T05:00:00.000Z`,
  endTime: `2026-01-0${day}T05:30:00.000Z`,
  readingMinutes: 30,
  date: `2026-01-0${day}T00:00:00.000Z`,
  memo,
  createdAt: "",
  updatedAt: "",
  book: { title: "책", thumbnail: null },
});

const NOVEL: CustomBookNoteTemplateDTO = {
  id: 12,
  name: "소설 노트",
  description: "",
  sections: [section("c_a", "인물"), section("c_b", "장면")],
};

/** 내 기록법 "소설 노트"로 쓴 노트. */
const toNovelNote = (
  sections: BookNoteDTO["sections"],
  deleted = false,
): BookNoteDTO => ({
  ...toNote("", ""),
  template: "CUSTOM",
  customTemplate: { id: 12, name: "소설 노트", deleted },
  sections,
});

interface Setup {
  custom?: () => Promise<CustomBookNoteTemplateDTO[]>;
  templates?: () => Promise<BookNoteTemplateDTO[]>;
  quotes?: () => Promise<QuoteDTO[]>;
  logs?: ReadingLogListItemDTO[];
  /** 개발 환경처럼 렌더와 effect를 두 번 실행한다. */
  strict?: boolean;
}

const renderNote = (
  note: BookNoteDTO | null,
  {
    templates = async () => TEMPLATES,
    custom = async () => [],
    quotes = async () => [],
    logs = [],
    strict = false,
  }: Setup = {},
) => {
  const get = vi.spyOn(apiClient, "get").mockImplementation((url) => {
    if (url === NOTE_URL) return Promise.resolve(note) as never;
    if (url === CUSTOM_URL) return custom() as never;
    if (url === "/api/quote") return quotes() as never;
    if (url === "/api/reading-log") {
      const page = { meta: { hasNextPage: false }, items: logs };
      return Promise.resolve(page) as never;
    }
    return templates() as never;
  });
  const Wrapper = strict ? StrictMode : Fragment;
  return {
    ...renderWithClient(
      <Wrapper>
        <MyBookNote myBookId={7} />
      </Wrapper>,
    ),
    get,
  };
};

beforeEach(() => {
  sessionStorage.clear();
  push.mockClear();
});

const field = (label: string) =>
  screen.getByLabelText<HTMLTextAreaElement>(label);

const write = (label: string, value: string) =>
  fireEvent.change(field(label), { target: { value } });

const clickButton = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }));

const openForm = async (buttonName: string) => {
  fireEvent.click(await screen.findByRole("button", { name: buttonName }));
  await screen.findByRole("combobox", { name: "기록법" });
};

/** base-ui는 펼침 화살표도 글자로 넣는다. */
const chosenTemplate = () =>
  screen
    .getByRole("combobox", { name: "기록법" })
    .textContent?.replace("▼", "");

const chooseTemplate = async (name: string) => {
  fireEvent.click(screen.getByRole("combobox", { name: "기록법" }));
  const option = await screen.findByRole("option", { name });
  // 목록은 포인터가 올라간 항목만 클릭으로 받는다.
  fireEvent.pointerMove(option);
  fireEvent.mouseMove(option);
  fireEvent.click(option);
};

it("처음 쓸 때 권하는 기록법의 질문이 나오고, 저장하면 쓴 칸만 보인다", async () => {
  const put = vi.spyOn(apiClient, "put").mockResolvedValue(toNote("요약", ""));
  renderNote(null);

  await screen.findByText("아직 독서 노트가 없어요");
  await openForm("노트 쓰기");
  expect(screen.getByText("한 문장 질문")).toBeTruthy();
  write("한 문장", " 요약 ");
  clickButton("저장");

  expect(await screen.findByText("요약")).toBeTruthy();
  expect(screen.getByText("2026년 01월 03일 수정")).toBeTruthy();
  expect(screen.queryByText("이유")).toBeNull();
  expect(put).toHaveBeenCalledWith(NOTE_URL, {
    template: "ONE_SENTENCE",
    sections: [{ key: "summary", content: "요약" }],
  });
});

it("고치지 않고 저장하면 요청 없이 노트로 돌아간다", async () => {
  const put = vi.spyOn(apiClient, "put");
  renderNote(toNote("요약", "까닭"));

  await openForm("수정");
  clickButton("저장");

  await screen.findByRole("button", { name: "수정" });
  expect(put).not.toHaveBeenCalled();
});

it("쓰는 동안 다른 기기에서 고친 칸을 옛 내용으로 덮지 않는다", async () => {
  const put = vi
    .spyOn(apiClient, "put")
    .mockResolvedValue(toNote("새 요약", "다른 기기에서 고침"));
  const { client } = renderNote(toNote("요약", "까닭"));

  await openForm("수정");
  // 캐시 변경은 한 박자 늦게 화면에 닿는다. 기다리지 않으면 옛 노트로 저장된다.
  await act(async () => {
    client.setQueryData(NOTE_KEY, toNote("요약", "다른 기기에서 고침"));
    await new Promise((resolve) => setTimeout(resolve, 10));
  });
  write("한 문장", "새 요약");
  clickButton("저장");

  await waitFor(() => expect(put).toHaveBeenCalled());
  expect(put.mock.calls[0][1]).toMatchObject({
    sections: [{ key: "summary", content: "새 요약" }],
  });
});

it("기록법을 바꿨다가 되돌려도 쓴 글이 남는다", async () => {
  renderNote(null);

  await openForm("노트 쓰기");
  write("한 문장", "요약");
  await chooseTemplate("자유 노트");
  expect(await screen.findByText("자유롭게 적어요.")).toBeTruthy();
  expect(field("노트").value).toBe("");
  await chooseTemplate("한 문장 정리");

  await screen.findByText("한 문장으로 줄여요.");
  expect(field("한 문장").value).toBe("요약");
});

it("쓴 노트의 기록법을 바꾸면 무엇이 지워지는지 확인한 뒤에만 저장한다", async () => {
  const put = vi
    .spyOn(apiClient, "put")
    .mockRejectedValueOnce(APIError.network());
  renderNote(toNote("요약", ""));

  await openForm("수정");
  await chooseTemplate("자유 노트");
  await screen.findByText("자유롭게 적어요.");
  write("노트", "긴 글");
  clickButton("저장");

  const dialog = await screen.findByRole("alertdialog");
  expect(
    within(dialog).getByText(/'한 문장'의 내용이 삭제됩니다/),
  ).toBeTruthy();
  fireEvent.click(within(dialog).getByRole("button", { name: "취소" }));
  await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
  expect(put).not.toHaveBeenCalled();
  expect(field("노트").value).toBe("긴 글");

  clickButton("저장");
  await screen.findByRole("alertdialog");
  act(() => {
    const button = screen.getByRole("button", { name: "바꾸고 저장" });
    button.click();
    button.click();
  });

  expect(await screen.findByText(/서버에 연결할 수 없습니다/)).toBeTruthy();
  expect(put).toHaveBeenCalledTimes(1);
  expect(put.mock.calls[0][1]).toEqual({
    template: "FREE",
    sections: [{ key: "body", content: "긴 글" }],
  });
  expect(field("노트").value).toBe("긴 글");
});

it("저장을 연달아 눌러도 요청은 한 번이고, 실패하면 노트도 입력값도 그대로다", async () => {
  let fail: (error: APIError) => void = () => {};
  const put = vi.spyOn(apiClient, "put").mockReturnValue(
    new Promise((_resolve, reject) => {
      fail = reject;
    }),
  );
  const { client } = renderNote(toNote("요약", ""));

  await openForm("수정");
  write("한 문장", "새 요약");
  act(() => {
    const button = screen.getByRole("button", { name: "저장" });
    button.click();
    button.click();
  });
  await screen.findByRole("button", { name: "저장 중…" });
  act(() => fail(APIError.network()));

  expect(await screen.findByText(/서버에 연결할 수 없습니다/)).toBeTruthy();
  expect(put).toHaveBeenCalledTimes(1);
  expect(field("한 문장").value).toBe("새 요약");
  expect(client.getQueryData(NOTE_KEY)).toEqual(toNote("요약", ""));
});

it("기록법을 불러오지 못하면 다시 시도하거나 보던 노트로 돌아갈 수 있다", async () => {
  renderNote(toNote("요약", ""), {
    templates: () => Promise.reject(APIError.network()),
  });

  fireEvent.click(await screen.findByRole("button", { name: "수정" }));
  await screen.findByText("기록법을 불러오지 못했어요");
  expect(screen.getByRole("button", { name: "다시 시도" })).toBeTruthy();
  clickButton("취소");

  expect(await screen.findByText("요약")).toBeTruthy();
});

/** 서버처럼 인용구는 쪽 순서, 기록은 최신순이다. */
const COLLECTED: Setup = {
  quotes: async () => [toQuote(1, 5, "첫 문장"), toQuote(2, 14, "둘째 문장")],
  logs: [toLog(1, 4, "나중 메모"), toLog(2, 3, null), toLog(3, 2, "처음 메모")],
};

const openPicker = async (label: string) => {
  fireEvent.click(
    await screen.findByRole("button", { name: `${label}에 가져오기` }),
  );
  return within(await screen.findByRole("dialog"));
};

const pick = (dialog: ReturnType<typeof within>, name: RegExp) =>
  fireEvent.click(dialog.getByRole("checkbox", { name }));

it.each<[string, Setup, string]>([
  ["둘 다", COLLECTED, "모아 둔 인용구 2개와 메모 2개로 시작할 수 있어요."],
  ["메모만", { logs: COLLECTED.logs }, "모아 둔 메모 2개로 시작할 수 있어요."],
])("노트가 없으면 모아 둔 것(%s)을 알려 준다", async (_case, setup, text) => {
  renderNote(null, setup);

  expect(await screen.findByText(text)).toBeTruthy();
});

it("모아 둔 것이 없으면 안내도 가져오기 버튼도 없다", async () => {
  renderNote(null, { logs: [toLog(1, 3, null), toLog(2, 4, "  ")] });

  await openForm("노트 쓰기");
  await act(() => new Promise((resolve) => setTimeout(resolve, 10)));
  expect(screen.queryByText(/시작할 수 있어요/)).toBeNull();
  expect(screen.queryByRole("button", { name: /가져오기/ })).toBeNull();
});

it("인용구를 불러오지 못해도 메모는 가져올 수 있다", async () => {
  renderNote(null, {
    ...COLLECTED,
    quotes: () => Promise.reject(APIError.network()),
  });

  await openForm("노트 쓰기");
  const dialog = await openPicker("이유");
  expect(dialog.getAllByRole("checkbox")).toHaveLength(2);
});

it("고른 글을 그 칸에 쓰던 글 뒤에 넣는다. 고른 순서와 상관없이 목록 순서다", async () => {
  const put = vi.spyOn(apiClient, "put").mockResolvedValue(toNote("", "글"));
  renderNote(null, COLLECTED);

  await openForm("노트 쓰기");
  write("이유", "쓰던 글");
  const dialog = await openPicker("이유");
  expect(
    dialog.getByRole<HTMLButtonElement>("button", { name: "넣기" }).disabled,
  ).toBe(true);
  // 읽은 순서로 보인다.
  expect(
    dialog.getAllByText(/메모$/).map(({ textContent }) => textContent),
  ).toEqual(["처음 메모", "나중 메모"]);
  pick(dialog, /나중 메모/);
  pick(dialog, /첫 문장/);
  pick(dialog, /둘째 문장/);
  pick(dialog, /둘째 문장/);
  fireEvent.click(dialog.getByRole("button", { name: "2개 넣기" }));

  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  const inserted = '쓰던 글\n"첫 문장" (5쪽)\n나중 메모 (01월 04일)';
  expect(field("이유").value).toBe(inserted);
  expect(field("한 문장").value).toBe("");

  clickButton("저장");
  await waitFor(() => expect(put).toHaveBeenCalled());
  expect(put.mock.calls[0][1]).toMatchObject({
    sections: [{ key: "reason", content: inserted }],
  });
});

it("칸의 상한을 넘으면 얼마나 많은지 알리고 넣지 못하게 한다", async () => {
  renderNote(null, COLLECTED);

  await openForm("노트 쓰기");
  // 줄바꿈 1자와 `"첫 문장" (5쪽)` 11자를 더하면 정확히 1,000자다.
  write("이유", "가".repeat(988));
  let dialog = await openPicker("이유");
  expect(dialog.getByText("남은 글자 12자")).toBeTruthy();
  pick(dialog, /첫 문장/);
  expect(dialog.getByText("남은 글자 0자")).toBeTruthy();
  fireEvent.click(dialog.getByRole("button", { name: "취소" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

  write("이유", "가".repeat(989));
  dialog = await openPicker("이유");
  pick(dialog, /첫 문장/);
  expect(dialog.getByText(/글자보다 1자 많아요/)).toBeTruthy();
  expect(
    dialog.getByRole<HTMLButtonElement>("button", { name: "1개 넣기" })
      .disabled,
  ).toBe(true);
});

it("비어서 저장하지 못한 뒤 가져와 넣으면 오류 안내가 사라진다", async () => {
  renderNote(null, COLLECTED);

  await openForm("노트 쓰기");
  clickButton("저장");
  await screen.findByText("한 칸 이상 적어주세요.");
  const dialog = await openPicker("한 문장");
  pick(dialog, /첫 문장/);
  fireEvent.click(dialog.getByRole("button", { name: "1개 넣기" }));

  await waitFor(() =>
    expect(screen.queryByText("한 칸 이상 적어주세요.")).toBeNull(),
  );
});

it("이미 쓴 노트를 볼 때는 가져올 글을 불러오지 않는다", async () => {
  const { get } = renderNote(toNote("요약", ""), COLLECTED);

  await screen.findByText("요약");
  expect(get.mock.calls.map(([url]) => url)).toEqual([NOTE_URL]);
});

// 창은 사라지는 동안에도 화면에 남아 있어, 그 사이에 다시 열면 앞의 선택이 이어질 수 있다.
it("넣자마자 다른 칸에서 다시 열어도 고른 것 없이 시작한다", async () => {
  renderNote(null, COLLECTED);

  await openForm("노트 쓰기");
  const dialog = await openPicker("한 문장");
  // jsdom에는 전환이 없어 창이 바로 사라진다. 끝나지 않는 전환을 흉내 내 남아 있게 한다.
  const popup = screen.getByRole("dialog");
  popup.getAnimations = () => [
    { finished: new Promise(() => {}) } as unknown as Animation,
  ];
  const otherButton = screen.getByRole("button", {
    name: "이유에 가져오기",
    hidden: true,
  });
  pick(dialog, /첫 문장/);
  fireEvent.click(dialog.getByRole("button", { name: "1개 넣기" }));
  expect(popup.isConnected).toBe(true);
  fireEvent.click(otherButton);

  const reopened = within(await screen.findByRole("dialog"));
  expect(reopened.getByText(/'이유' 칸에 복사해/)).toBeTruthy();
  expect(
    reopened
      .getAllByRole("checkbox")
      .map((checkbox) => checkbox.getAttribute("aria-checked")),
  ).toEqual(["false", "false", "false", "false"]);
});

it("내 기록법으로 쓴 노트를 그 기록법으로 열고, 고친 칸만 저장한다", async () => {
  const note = toNovelNote([
    written("c_a", "인물", "주인공"),
    written("c_b", "장면", ""),
    written("c_c", "문체", "간결함", true),
  ]);
  const put = vi.spyOn(apiClient, "put").mockResolvedValue(note);
  renderNote(note, { custom: async () => [NOVEL] });

  await openForm("수정");
  expect(chosenTemplate()).toBe("소설 노트");
  expect(field("인물").value).toBe("주인공");
  expect(field("문체").value).toBe("간결함");
  expect(
    screen.getByText(
      "문체 질문 기록법에서 뺀 칸이에요. 비우고 저장하면 사라져요.",
    ),
  ).toBeTruthy();
  write("장면", "첫 장면");
  clickButton("저장");

  await waitFor(() => expect(put).toHaveBeenCalled());
  expect(screen.queryByRole("alertdialog")).toBeNull();
  expect(put).toHaveBeenCalledWith(NOTE_URL, {
    template: "CUSTOM",
    customTemplateId: 12,
    sections: [{ key: "c_b", content: "첫 장면" }],
  });
});

it("지운 기록법으로 쓴 노트도 계속 고칠 수 있다", async () => {
  const put = vi.spyOn(apiClient, "put");
  renderNote(toNovelNote([written("c_a", "인물", "주인공")], true));

  await openForm("수정");
  expect(chosenTemplate()).toBe("소설 노트 (삭제함)");
  expect(field("인물").value).toBe("주인공");
  clickButton("저장");

  await screen.findByRole("button", { name: "수정" });
  expect(put).not.toHaveBeenCalled();
});

it("내 기록법끼리 바꿔도 지워지는 글을 먼저 확인한다", async () => {
  const put = vi.spyOn(apiClient, "put");
  const other = {
    ...NOVEL,
    id: 13,
    name: "업무 책",
    sections: [section("c_x", "배운 것")],
  };
  renderNote(toNovelNote([written("c_a", "인물", "주인공")]), {
    custom: async () => [NOVEL, other],
  });

  await openForm("수정");
  await chooseTemplate("업무 책");
  write("배운 것", "글");
  clickButton("저장");

  const dialog = await screen.findByRole("alertdialog");
  expect(within(dialog).getByText(/'인물'의 내용이 삭제됩니다/)).toBeTruthy();
  expect(put).not.toHaveBeenCalled();
});

// "없음"으로 보면 쓰던 기록법이 지운 것으로 잘못 보인다.
it("내 기록법을 불러오지 못하면 폼 대신 다시 시도하게 한다", async () => {
  const custom = vi
    .fn<() => Promise<CustomBookNoteTemplateDTO[]>>()
    .mockRejectedValueOnce(APIError.network())
    .mockResolvedValue([NOVEL]);
  renderNote(toNovelNote([written("c_a", "인물", "주인공")]), { custom });

  fireEvent.click(await screen.findByRole("button", { name: "수정" }));
  await screen.findByText("기록법을 불러오지 못했어요");
  expect(screen.queryByRole("combobox", { name: "기록법" })).toBeNull();
  clickButton("다시 시도");

  await screen.findByRole("combobox", { name: "기록법" });
  expect(field("인물").value).toBe("주인공");
});

it("내 기록법이 있을 때만 목록을 두 묶음으로 나눈다", async () => {
  renderNote(null, { custom: async () => [NOVEL] });

  await openForm("노트 쓰기");
  fireEvent.click(screen.getByRole("combobox", { name: "기록법" }));
  const groups = await screen.findAllByRole("group");
  expect(groups.map(({ textContent }) => textContent?.slice(0, 7))).toEqual([
    "내 기록법소설",
    "기본 기록법자",
  ]);
});

it("내 기록법이 없으면 묶음 제목이 없다", async () => {
  renderNote(null);

  await openForm("노트 쓰기");
  fireEvent.click(screen.getByRole("combobox", { name: "기록법" }));
  await screen.findByRole("option", { name: "자유 노트" });
  expect(screen.queryByText("기본 기록법")).toBeNull();
});

it("내 기록법이 20개면 이동하지 않고 지우라고 안내한다", async () => {
  renderNote(null, {
    custom: async () =>
      Array.from({ length: 20 }, (_, index) => ({ ...NOVEL, id: index + 1 })),
  });

  await openForm("노트 쓰기");
  clickButton("내 기록법 만들기");

  expect(
    await screen.findByText(
      "20개까지 만들 수 있어요. 안 쓰는 기록법을 지워주세요.",
    ),
  ).toBeTruthy();
  expect(push).not.toHaveBeenCalled();
  expect(readBookNoteDraft(7)).toBeNull();
});

/** 내 기록법을 고르고 그 메뉴의 항목을 누른다. */
const clickTemplateMenu = async (item: "수정" | "삭제") => {
  fireEvent.click(
    await screen.findByRole("button", { name: "소설 노트 메뉴" }),
  );
  const menu = within(
    await screen.findByRole("dialog", { name: "소설 노트 메뉴" }),
  );
  fireEvent.click(menu.getByRole("button", { name: item }));
};

const deleteNovel = async () => {
  await clickTemplateMenu("삭제");
  const dialog = within(await screen.findByRole("alertdialog"));
  const warnsUnsaved = dialog.queryByText(/지금 쓰던 글은/) !== null;
  fireEvent.click(dialog.getByRole("button", { name: "삭제" }));
  await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
  return { warnsUnsaved };
};

const novelThenNothing = () =>
  vi
    .fn<() => Promise<CustomBookNoteTemplateDTO[]>>()
    .mockResolvedValueOnce([NOVEL])
    .mockResolvedValue([]);

it("새 노트에서 고른 기록법을 지우면 권하는 기록법으로 돌아간다", async () => {
  vi.spyOn(apiClient, "delete").mockResolvedValue(undefined);
  renderNote(null, { custom: novelThenNothing() });

  await openForm("노트 쓰기");
  write("한 문장", "남을 글");
  await chooseTemplate("소설 노트");
  write("인물", "쓰던 글");
  const { warnsUnsaved } = await deleteNovel();

  expect(warnsUnsaved).toBe(true);
  await waitFor(() => expect(chosenTemplate()).toBe("한 문장 정리"));
  expect(field("한 문장").value).toBe("남을 글");
});

it("이미 그 기록법으로 쓴 노트는 지운 뒤에도 계속 쓸 수 있다", async () => {
  vi.spyOn(apiClient, "delete").mockResolvedValue(undefined);
  renderNote(toNovelNote([written("c_a", "인물", "주인공")]), {
    custom: novelThenNothing(),
  });

  await openForm("수정");
  write("인물", "고치던 글");
  const { warnsUnsaved } = await deleteNovel();

  expect(warnsUnsaved).toBe(false);
  await waitFor(() => expect(chosenTemplate()).toBe("소설 노트 (삭제함)"));
  expect(field("인물").value).toBe("고치던 글");
  // 지운 기록법은 다시 고치거나 지울 수 없다.
  expect(screen.queryByRole("button", { name: /메뉴$/ })).toBeNull();
});

it("기본 기록법에는 메뉴가 없다", async () => {
  renderNote(null, { custom: async () => [NOVEL] });

  await openForm("노트 쓰기");

  expect(screen.queryByRole("button", { name: /메뉴$/ })).toBeNull();
});

it("기록법을 만들러 가면 쓰던 노트를 보관하고 이동한다", async () => {
  const put = vi.spyOn(apiClient, "put");
  renderNote(null);

  await openForm("노트 쓰기");
  write("한 문장", "쓰던 글");
  clickButton("내 기록법 만들기");

  expect(push.mock.calls).toEqual([["/library/7/note-templates/new"]]);
  expect(readBookNoteDraft(7)).toMatchObject({
    openedNote: null,
    input: { templateId: "ONE_SENTENCE", contents: { summary: "쓰던 글" } },
  });
  expect(put).not.toHaveBeenCalled();
});

it("수정을 누르면 쓰던 노트를 보관하고 그 기록법의 수정 주소로 간다", async () => {
  renderNote(toNovelNote([written("c_a", "인물", "주인공")]), {
    custom: async () => [NOVEL],
  });

  await openForm("수정");
  write("인물", "고치던 글");
  await clickTemplateMenu("수정");

  expect(push.mock.calls).toEqual([["/library/7/note-templates/12/edit"]]);
  const draft = readBookNoteDraft(7);
  expect(draft?.input.contents.c_a).toBe("고치던 글");
  expect(draft?.openedNote?.sections[0].content).toBe("주인공");
});

const toDraft = (
  input: BookNoteDraft["input"],
  openedNote: BookNoteDTO | null = null,
  myBookId = 7,
): BookNoteDraft => ({
  myBookId,
  openedNote: openedNote && {
    ...openedNote,
    updatedAt: new Date(openedNote.updatedAt),
  },
  input,
});

it("돌아오면 폼이 열려 있고, 새 기록법이 골라져 있고, 쓰던 글이 있다", async () => {
  keepBookNoteDraft(
    toDraft({ templateId: "CUSTOM:12", contents: { summary: "쓰던 글" } }),
  );
  renderNote(null, { custom: async () => [NOVEL], strict: true });

  const select = await screen.findByRole("combobox", { name: "기록법" });
  expect(chosenTemplate()).toBe("소설 노트");
  expect(document.activeElement).toBe(select);
  expect(field("인물").value).toBe("");
  // 한 번 되살리면 지운다. 남겨 두면 다음에 열 때 옛 글이 나온다.
  expect(readBookNoteDraft(7)).toBeNull();

  await chooseTemplate("한 문장 정리");
  await screen.findByText("한 문장으로 줄여요.");
  expect(field("한 문장").value).toBe("쓰던 글");
});

it("돌아와서 기록법을 불러오지 못하면 취소해도 쓰던 글을 버리지 않는다", async () => {
  const custom = vi
    .fn<() => Promise<CustomBookNoteTemplateDTO[]>>()
    .mockRejectedValueOnce(APIError.network())
    .mockResolvedValue([NOVEL]);
  const draft = toDraft({
    templateId: "CUSTOM:12",
    contents: { c_a: "쓰던 글" },
  });
  keepBookNoteDraft(draft);
  renderNote(null, { custom });

  // 폼이 열리지 않아 사용자는 쓰던 글이 있는지 모른다. 새로고침해도 남아 있어야 한다.
  await screen.findByText("기록법을 불러오지 못했어요");
  expect(readBookNoteDraft(7)).toEqual(draft);
  clickButton("취소");
  await openForm("노트 쓰기");

  expect(chosenTemplate()).toBe("소설 노트");
  expect(field("인물").value).toBe("쓰던 글");
  expect(readBookNoteDraft(7)).toBeNull();
});

it("보관한 기록법이 그사이 지워졌으면 권하는 기록법으로 연다", async () => {
  keepBookNoteDraft(
    toDraft({ templateId: "CUSTOM:99", contents: { summary: "쓰던 글" } }),
  );
  renderNote(null, { custom: async () => [NOVEL] });

  await screen.findByRole("combobox", { name: "기록법" });
  expect(chosenTemplate()).toBe("한 문장 정리");
  expect(field("한 문장").value).toBe("쓰던 글");
});

it("기록법에서 칸을 빼고 돌아와도 그 칸의 저장된 글은 남는다", async () => {
  const [, scene] = NOVEL.sections;
  const opened = toNovelNote([
    written("c_a", "인물", "주인공"),
    written("c_b", "장면", ""),
  ]);
  keepBookNoteDraft(
    toDraft(
      { templateId: "CUSTOM:12", contents: { c_a: "주인공", c_b: "" } },
      opened,
    ),
  );
  renderNote(
    toNovelNote([
      written("c_b", "장면", ""),
      written("c_a", "인물", "주인공", true),
    ]),
    { custom: async () => [{ ...NOVEL, sections: [scene] }] },
  );

  await screen.findByRole("combobox", { name: "기록법" });
  expect(field("인물").value).toBe("주인공");
  expect(screen.getByText(/기록법에서 뺀 칸이에요/)).toBeTruthy();
});

it("다녀온 사이 다른 기기에서 고친 칸은 보내지 않는다", async () => {
  const put = vi
    .spyOn(apiClient, "put")
    .mockResolvedValue(toNote("새 요약", "새 이유"));
  keepBookNoteDraft(
    toDraft(
      {
        templateId: "ONE_SENTENCE",
        contents: { summary: "새 요약", reason: "옛 이유" },
      },
      toNote("요약", "옛 이유"),
    ),
  );
  renderNote(toNote("요약", "새 이유"));

  await screen.findByRole("combobox", { name: "기록법" });
  clickButton("저장");

  await waitFor(() => expect(put).toHaveBeenCalled());
  expect(put.mock.calls[0][1]).toMatchObject({
    sections: [{ key: "summary", content: "새 요약" }],
  });
});

it("되살린 글을 취소하고 다시 열면 저장된 노트로 시작한다", async () => {
  const saved = toNote("저장된 요약", "");
  keepBookNoteDraft(
    toDraft(
      { templateId: "ONE_SENTENCE", contents: { summary: "쓰던 글" } },
      saved,
    ),
  );
  renderNote(saved);

  await screen.findByRole("combobox", { name: "기록법" });
  expect(field("한 문장").value).toBe("쓰던 글");
  clickButton("취소");
  await openForm("수정");

  expect(field("한 문장").value).toBe("저장된 요약");
});

it("다른 책의 노트를 보관해 뒀으면 폼을 열지 않고 그대로 둔다", async () => {
  keepBookNoteDraft(
    toDraft({ templateId: "FREE", contents: { body: "다른 책" } }, null, 8),
  );
  renderNote(null);

  await screen.findByRole("button", { name: "노트 쓰기" });
  expect(screen.queryByRole("combobox", { name: "기록법" })).toBeNull();
  expect(readBookNoteDraft(8)).not.toBeNull();
});
