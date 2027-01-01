import {
  act,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import type { ComponentProps } from "react";
import { expect, it, vi } from "vitest";

import type { CustomBookNoteTemplate } from "@/entities/book-note";
import { APIError, apiClient } from "@/shared/api";
import { renderWithClient } from "@test/render-hook-with-client";

import { SaveBookNoteTemplateForm } from "./save-book-note-template-form";

const CREATED = { id: 12, name: "소설 노트", description: "", sections: [] };

const renderForm = (
  props: Partial<ComponentProps<typeof SaveBookNoteTemplateForm>> = {},
) => {
  const onSaved = vi.fn();
  const onCancel = vi.fn();
  const { unmount } = renderWithClient(
    <SaveBookNoteTemplateForm
      onSaved={onSaved}
      onCancel={onCancel}
      {...props}
    />,
  );
  return { onSaved, onCancel, unmount };
};

const input = (name: string) =>
  screen.getByRole<HTMLInputElement>("textbox", { name });

const write = (name: string, value: string) =>
  fireEvent.change(input(name), { target: { value } });

const clickButton = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }));

/** 화면에 놓인 순서대로의 칸 이름. 열린 칸은 입력칸에서, 접힌 칸은 글에서 읽는다. */
const labels = () =>
  [...document.querySelectorAll("[data-slot=template-section]")].map(
    (item) =>
      item.querySelector("input")?.value ??
      item.querySelector("[data-slot=section-label]")?.textContent,
  );

const row = (position: number) =>
  screen.getByRole("button", {
    name: new RegExp(`^${position}번째 칸 고치기`),
  });

const openSection = async (position: number) => {
  fireEvent.click(row(position));
  await screen.findByRole("textbox", { name: `${position}번째 칸 이름` });
};

/** 빼기는 열린 칸에만 있다. */
const removeSection = async (position: number) => {
  if (!screen.queryByRole("button", { name: `${position}번째 칸 빼기` })) {
    await openSection(position);
  }
  clickButton(`${position}번째 칸 빼기`);
};

/** 이름이 `names`인 칸을 차례로 채운다. */
const fillSections = async (...names: string[]) => {
  for (const [index, name] of names.entries()) {
    if (index > 0) clickButton("칸 추가");
    await screen.findByRole("textbox", { name: `${index + 1}번째 칸 이름` });
    write(`${index + 1}번째 칸 이름`, name);
  }
};

const openMenu = async (position: number) => {
  clickButton(`${position}번째 칸 옮기기`);
  return within(
    await screen.findByRole("dialog", { name: `${position}번째 칸 옮기기` }),
  );
};

it("빈 칸 하나에서 시작하고, 앞뒤 공백을 지워 보낸다", async () => {
  const post = vi.spyOn(apiClient, "post").mockResolvedValue(CREATED);
  const { onSaved } = renderForm();

  expect(labels()).toEqual([""]);
  write("이름", " 소설 노트 ");
  write("1번째 칸 이름", " 인물 ");
  write("1번째 칸 안내 질문", " 누구인가요? ");
  clickButton("만들기");

  await waitFor(() => expect(onSaved).toHaveBeenCalledWith(CREATED));
  expect(post).toHaveBeenCalledWith("/api/book-note/custom-templates", {
    name: "소설 노트",
    sections: [{ label: "인물", prompt: "누구인가요?" }],
  });
});

it("안내 질문의 글자 수를 보이고, 넘치면 자르지 않고 얼마나 줄일지 알린다", async () => {
  const post = vi.spyOn(apiClient, "post");
  renderForm();
  write("이름", "소설 노트");
  write("1번째 칸 이름", "인물");
  expect(screen.getByText("0 / 100")).toBeTruthy();

  const long = "가".repeat(103);
  write("1번째 칸 안내 질문", long);
  expect(screen.getByText("103 / 100")).toBeTruthy();
  expect(screen.getByText("3자를 줄여주세요")).toBeTruthy();
  expect(input("1번째 칸 안내 질문").value).toBe(long);

  clickButton("만들기");
  await waitFor(() =>
    expect(document.activeElement).toBe(input("1번째 칸 안내 질문")),
  );
  expect(post).not.toHaveBeenCalled();
});

// 서버는 이모지를 한 글자로 센다. 두 글자로 세면 저장되는 글을 넘쳤다고 안내한다.
it("이모지도 한 글자로 센다", () => {
  renderForm();

  write("1번째 칸 안내 질문", "📚".repeat(100));

  expect(screen.getByText("100 / 100")).toBeTruthy();
  expect(input("1번째 칸 안내 질문").getAttribute("aria-invalid")).toBe(
    "false",
  );
});

it("접힌 칸의 안내 질문이 넘치면 그 칸을 열어 질문으로 데려간다", async () => {
  renderForm();
  write("이름", "소설 노트");
  write("1번째 칸 이름", "인물");
  write("1번째 칸 안내 질문", "가".repeat(101));
  clickButton("칸 추가");
  await screen.findByRole("textbox", { name: "2번째 칸 이름" });
  write("2번째 칸 이름", "장면");

  clickButton("만들기");

  await waitFor(() =>
    expect(document.activeElement).toBe(input("1번째 칸 안내 질문")),
  );
});

it("안내 질문의 줄바꿈을 그대로 보낸다", async () => {
  const post = vi.spyOn(apiClient, "post").mockResolvedValue(CREATED);
  renderForm();
  write("이름", "소설 노트");
  write("1번째 칸 이름", "인물");
  write("1번째 칸 안내 질문", "누구인가요?\n왜 기억에 남나요?");

  clickButton("만들기");

  await waitFor(() => expect(post).toHaveBeenCalled());
  expect(post.mock.calls[0][1]).toMatchObject({
    sections: [{ prompt: "누구인가요?\n왜 기억에 남나요?" }],
  });
});

it("이름을 비우고 만들면 이름 칸으로 데려가 알린다", async () => {
  const post = vi.spyOn(apiClient, "post");
  renderForm();
  write("1번째 칸 이름", "인물");
  clickButton("만들기");

  const error = await screen.findByText("이름을 적어주세요.");
  expect(input("이름").getAttribute("aria-describedby")).toBe(error.id);
  expect(document.activeElement).toBe(input("이름"));
  expect(post).not.toHaveBeenCalled();
});

it("메뉴를 닫지 않고 이어서 옮기고, 바뀐 순서로 보낸다", async () => {
  const post = vi.spyOn(apiClient, "post").mockResolvedValue(CREATED);
  renderForm();
  write("이름", "소설 노트");
  await fillSections("인물", "장면", "문체");

  await openMenu(3);
  clickButton("위로");
  await waitFor(() => expect(labels()).toEqual(["인물", "문체", "장면"]));
  clickButton("위로");
  await waitFor(() => expect(labels()).toEqual(["문체", "인물", "장면"]));
  // 열어 둔 칸은 옮겨도 그 칸이 열려 있다.
  expect(input("1번째 칸 이름").value).toBe("문체");
  const up = screen.getByRole<HTMLButtonElement>("button", { name: "위로" });
  expect(up.disabled).toBe(true);
  expect(document.activeElement).toBe(
    screen.getByRole("button", { name: "아래로" }),
  );

  clickButton("만들기");
  await waitFor(() => expect(post).toHaveBeenCalled());
  expect(post.mock.calls[0][1]).toMatchObject({
    sections: [{ label: "문체" }, { label: "인물" }, { label: "장면" }],
  });
});

it("한 칸만 열어 두고, 접힌 칸은 이름과 질문을 글로 보인다", async () => {
  renderForm();
  write("1번째 칸 이름", "인물");
  write("1번째 칸 안내 질문", "누구인가요?");

  clickButton("칸 추가");
  const second = await screen.findByRole("textbox", { name: "2번째 칸 이름" });
  expect(document.activeElement).toBe(second);
  expect(screen.queryByRole("textbox", { name: "1번째 칸 이름" })).toBeNull();
  expect(row(1).textContent).toContain("인물");
  expect(row(1).textContent).toContain("누구인가요?");

  await openSection(1);
  expect(input("1번째 칸 이름").value).toBe("인물");
  expect(input("1번째 칸 안내 질문").value).toBe("누구인가요?");
  expect(document.activeElement).toBe(input("1번째 칸 이름"));
  expect(row(2).textContent).toContain("이름 없는 칸");

  clickButton("1번째 칸 접기");
  await waitFor(() => expect(document.activeElement).toBe(row(1)));
  expect(screen.queryByRole("textbox", { name: /번째 칸/ })).toBeNull();
});

const suggestion = (label: string) =>
  within(screen.getByRole("group", { name: "눌러서 담기" })).getByRole(
    "button",
    { name: new RegExp(`^${label}`) },
  );

it("추천 칸을 담으면 비어 있던 칸부터 채우고, 접은 채로 이어 담는다", async () => {
  const post = vi.spyOn(apiClient, "post").mockResolvedValue(CREATED);
  renderForm();
  write("이름", "소설 노트");

  fireEvent.click(suggestion("인물"));
  await waitFor(() => expect(labels()).toEqual(["인물"]));
  expect(screen.queryByRole("textbox", { name: /번째 칸/ })).toBeNull();
  fireEvent.click(suggestion("줄거리"));
  await waitFor(() => expect(labels()).toEqual(["인물", "줄거리"]));
  expect(screen.getByText("'줄거리' 칸을 담았어요")).toBeTruthy();

  clickButton("만들기");
  await waitFor(() => expect(post).toHaveBeenCalled());
  expect(post.mock.calls[0][1]).toEqual({
    name: "소설 노트",
    sections: [
      { label: "인물", prompt: "누가 가장 마음에 남았나요?" },
      { label: "줄거리", prompt: "어떤 이야기였나요?" },
    ],
  });
});

it("이미 담은 추천 칸은 다시 담지 않고, 빼면 다시 담을 수 있다", async () => {
  renderForm();
  fireEvent.click(suggestion("인물"));
  await waitFor(() => expect(labels()).toEqual(["인물"]));

  expect(suggestion("인물").getAttribute("aria-disabled")).toBe("true");
  fireEvent.click(suggestion("인물"));
  fireEvent.click(suggestion("장면"));
  await waitFor(() => expect(labels()).toEqual(["인물", "장면"]));

  await removeSection(1);
  await waitFor(() => expect(labels()).toEqual(["장면"]));
  fireEvent.click(suggestion("인물"));
  await waitFor(() => expect(labels()).toEqual(["장면", "인물"]));
});

it("쓰던 칸은 추천 칸으로 덮지 않고 열어 둔다", async () => {
  renderForm();
  write("1번째 칸 안내 질문", "어디가 좋았나요?");

  fireEvent.click(suggestion("인물"));

  await waitFor(() => expect(labels()).toEqual(["", "인물"]));
  expect(input("1번째 칸 안내 질문").value).toBe("어디가 좋았나요?");
});

it("열 번째로 담으면 추천이 사라지므로 담은 칸으로 간다", async () => {
  renderForm();
  await fillSections(..."가나다라마바사아자");

  fireEvent.click(suggestion("인물"));

  await waitFor(() => expect(document.activeElement).toBe(row(10)));
  expect(screen.queryByRole("group", { name: "눌러서 담기" })).toBeNull();
});

it("접힌 칸이 잘못됐으면 그 칸을 열어 데려간다", async () => {
  const post = vi.spyOn(apiClient, "post");
  renderForm();
  write("이름", "소설 노트");
  await fillSections("", "장면");

  clickButton("만들기");

  const message = await screen.findByText("칸 이름을 적어주세요.");
  await waitFor(() =>
    expect(document.activeElement).toBe(input("1번째 칸 이름")),
  );
  expect(input("1번째 칸 이름").getAttribute("aria-describedby")).toBe(
    message.id,
  );
  expect(labels()).toEqual(["", "장면"]);
  expect(post).not.toHaveBeenCalled();
});

/** jsdom은 자리를 계산하지 않는다. 칸을 높이 100px로 차례로 쌓아 둔다. */
const layOutSections = () =>
  vi
    .spyOn(Element.prototype, "getBoundingClientRect")
    .mockImplementation(function (this: Element) {
      const item = this.closest("[data-slot=template-section]");
      const index = item ? [...item.parentElement!.children].indexOf(item) : 0;
      return new DOMRect(0, index * 100, 300, 100);
    });

const settle = () =>
  act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 60));
  });

it("손잡이를 끌어 옮기고, 끈 뒤에는 메뉴를 열지 않는다", async () => {
  const post = vi.spyOn(apiClient, "post").mockResolvedValue(CREATED);
  renderForm();
  write("이름", "소설 노트");
  await fillSections("인물", "장면", "문체");
  layOutSections();
  const handle = screen.getByRole("button", { name: "3번째 칸 옮기기" });
  const pointer = (clientY: number) => ({
    clientX: 10,
    clientY,
    button: 0,
    isPrimary: true,
    pointerId: 1,
  });

  fireEvent.pointerDown(handle, pointer(220));
  fireEvent.pointerMove(document, pointer(200));
  await settle();
  fireEvent.pointerMove(document, pointer(20));
  await settle();
  fireEvent.pointerUp(document, pointer(20));
  fireEvent.click(handle);
  // dnd-kit은 끈 직후 50ms 동안 문서의 클릭을 막는다. 다음 테스트까지 이어지지 않게 기다린다.
  await settle();

  await waitFor(() => expect(labels()).toEqual(["문체", "인물", "장면"]));
  expect(screen.queryByRole("button", { name: "위로" })).toBeNull();
  expect(screen.getByText("'문체' 칸을 1번째로 옮겼어요")).toBeTruthy();
  clickButton("만들기");
  await waitFor(() => expect(post).toHaveBeenCalled());
  expect(post.mock.calls[0][1]).toMatchObject({
    sections: [{ label: "문체" }, { label: "인물" }, { label: "장면" }],
  });
});

// Safari는 스크롤을 스스로 맞추지 않아, 여러 번 옮기면 그 칸이 창 밖으로 나간다.
it("열거나 옮긴 칸이 보이게 스크롤한다", async () => {
  const scrolled: string[] = [];
  // jsdom에는 없는 함수다.
  Element.prototype.scrollIntoView = function (this: Element) {
    scrolled.push(this.querySelector("input")?.value ?? "");
  };
  renderForm();
  await fillSections("인물", "장면");

  // 추가해 연 두 번째 칸. 그때는 아직 이름이 비어 있다.
  expect(scrolled).toEqual([""]);

  scrolled.length = 0;
  await openMenu(2);
  expect(scrolled).toEqual([]);
  clickButton("위로");

  await waitFor(() => expect(scrolled).toEqual(["장면"]));
  Reflect.deleteProperty(Element.prototype, "scrollIntoView");
});

it("가운데 칸을 빼도 나머지 칸의 글은 그대로다", async () => {
  renderForm();
  await fillSections("인물", "장면", "문체");

  await removeSection(2);

  await waitFor(() => expect(labels()).toEqual(["인물", "문체"]));
});

it("글이 있는 칸을 빼면 그 자리에서 되돌릴 수 있다", async () => {
  renderForm();
  await fillSections("인물", "장면", "문체");
  await openSection(2);
  write("2번째 칸 안내 질문", "어디인가요?");

  await removeSection(2);
  await screen.findByText("'장면' 칸을 뺐어요");
  const undo = screen.getByRole("button", { name: "되돌리기" });
  // 누르던 X가 사라지므로 바로 되돌릴 수 있는 곳으로 간다.
  expect(document.activeElement).toBe(undo);
  fireEvent.click(undo);

  await waitFor(() => expect(labels()).toEqual(["인물", "장면", "문체"]));
  expect(input("2번째 칸 안내 질문").value).toBe("어디인가요?");
  expect(document.activeElement).toBe(input("2번째 칸 이름"));
  expect(screen.queryByText("'장면' 칸을 뺐어요")).toBeNull();
});

it("빈 칸은 묻거나 알리지 않고 빼고, 그 자리에 온 칸으로 간다", async () => {
  renderForm();
  await fillSections("인물", "", "문체");

  await removeSection(2);

  await waitFor(() => expect(labels()).toEqual(["인물", "문체"]));
  expect(screen.queryByRole("button", { name: "되돌리기" })).toBeNull();
  expect(document.activeElement).toBe(row(2));
});

it("칸이 열 개로 다시 차면 되돌릴 수 없다고 알린다", async () => {
  renderForm();
  await fillSections("인물");
  for (let count = 2; count <= 10; count += 1) {
    clickButton("칸 추가");
    await screen.findByRole("textbox", { name: `${count}번째 칸 이름` });
  }

  await removeSection(1);
  await screen.findByRole("button", { name: "되돌리기" });
  clickButton("칸 추가");

  await screen.findByText("'인물' 칸을 뺐어요. 칸이 10개라 되돌릴 수 없어요.");
  expect(screen.queryByRole("button", { name: "되돌리기" })).toBeNull();
});

it("칸이 하나뿐이면 옮기거나 뺄 수 없고, 열 개면 더 추가할 수 없다", async () => {
  renderForm();
  expect(
    screen.queryByRole("button", { name: /칸 (옮기기|빼기)$/ }),
  ).toBeNull();

  for (let count = 2; count <= 10; count += 1) {
    clickButton("칸 추가");
    await screen.findByRole("textbox", { name: `${count}번째 칸 이름` });
  }

  expect(screen.queryByRole("button", { name: "칸 추가" })).toBeNull();
  expect(screen.getByText("칸은 10개까지 만들 수 있어요.")).toBeTruthy();
  expect(screen.getByText("10 / 10")).toBeTruthy();
  expect(screen.queryByRole("group", { name: "눌러서 담기" })).toBeNull();
});

it("칸의 메뉴에서 ESC를 누르면 메뉴만 닫힌다", async () => {
  const { onCancel } = renderForm();
  await fillSections("인물", "장면");

  await openMenu(2);
  fireEvent.keyDown(screen.getByRole("button", { name: "위로" }), {
    key: "Escape",
  });

  await waitFor(() =>
    expect(screen.queryByRole("button", { name: "위로" })).toBeNull(),
  );
  expect(onCancel).not.toHaveBeenCalled();
  expect(labels()).toEqual(["인물", "장면"]);
});

it("빈 이름은 그 칸에서 알리고 요청하지 않는다", async () => {
  const post = vi.spyOn(apiClient, "post");
  renderForm();
  await fillSections("인물", "");

  clickButton("만들기");

  await screen.findByText("이름을 적어주세요.");
  const message = screen.getByText("칸 이름을 적어주세요.");
  const empty = input("2번째 칸 이름");
  expect(empty.getAttribute("aria-invalid")).toBe("true");
  expect(empty.getAttribute("aria-describedby")).toBe(message.id);
  expect(post).not.toHaveBeenCalled();
});

it("연달아 눌러도 한 번만 만들고, 20개를 넘으면 지우라고 안내한다", async () => {
  let fail: (error: APIError) => void = () => {};
  const post = vi.spyOn(apiClient, "post").mockReturnValue(
    new Promise((_resolve, reject) => {
      fail = reject;
    }),
  );
  const { onSaved } = renderForm();
  write("이름", "소설 노트");
  await fillSections("인물");

  act(() => {
    const button = screen.getByRole("button", { name: "만들기" });
    button.click();
    button.click();
  });
  await screen.findByRole("button", { name: "만드는 중…" });
  act(() => fail(new APIError("서버 원문", "server", 409)));

  expect(
    await screen.findByText(
      "20개까지 만들 수 있어요. 안 쓰는 기록법을 지워주세요.",
    ),
  ).toBeTruthy();
  expect(post).toHaveBeenCalledTimes(1);
  expect(onSaved).not.toHaveBeenCalled();
  expect(labels()).toEqual(["인물"]);
});

const TEMPLATE: CustomBookNoteTemplate = {
  id: 12,
  name: "소설 노트",
  description: "설명",
  sections: [
    ["c_a", "인물"],
    ["c_b", "장면"],
  ].map(([key, label]) => ({
    key,
    label,
    prompt: "",
    placeholder: "",
    maxLength: 1000,
  })),
};

it("고치지 않고 저장하면 요청 없이 끝난다", async () => {
  const put = vi.spyOn(apiClient, "put");
  const { onSaved } = renderForm({ template: TEMPLATE });

  // 무엇이 있는지 먼저 보이게 모두 접어 둔다.
  expect(screen.queryByRole("textbox", { name: /번째 칸/ })).toBeNull();
  expect(labels()).toEqual(["인물", "장면"]);
  clickButton("저장");

  await waitFor(() => expect(onSaved).toHaveBeenCalledWith(TEMPLATE));
  expect(put).not.toHaveBeenCalled();
});

// 새 칸으로 되살리면 서버가 다른 칸으로 보고, 그 칸에 쓴 노트 글과 끊긴다.
it("뺐다가 되돌린 칸은 원래 칸이라 저장할 것이 없다", async () => {
  const put = vi.spyOn(apiClient, "put");
  const { onSaved } = renderForm({ template: TEMPLATE, unsavedKeys: ["c_b"] });

  await removeSection(2);
  fireEvent.click(await screen.findByRole("button", { name: "되돌리기" }));
  await waitFor(() => expect(labels()).toEqual(["인물", "장면"]));
  clickButton("저장");

  await waitFor(() => expect(onSaved).toHaveBeenCalledWith(TEMPLATE));
  expect(put).not.toHaveBeenCalled();
});

it("쓰던 글이 있는 칸을 빼면 확인한 뒤에만 저장한다", async () => {
  const put = vi.spyOn(apiClient, "put").mockResolvedValue(TEMPLATE);
  const { onSaved } = renderForm({ template: TEMPLATE, unsavedKeys: ["c_b"] });

  // 이름을 바꿔도 노트에서 보던 이름으로 묻는다.
  await openSection(2);
  write("2번째 칸 이름", "바꾼 이름");
  await removeSection(2);
  await waitFor(() => expect(labels()).toEqual(["인물"]));
  clickButton("저장");

  const confirm = within(await screen.findByRole("alertdialog"));
  expect(confirm.getByText(/'장면' 칸에 쓰던 글은/)).toBeTruthy();
  fireEvent.click(confirm.getByRole("button", { name: "취소" }));
  await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
  expect(put).not.toHaveBeenCalled();
  expect(labels()).toEqual(["인물"]);

  clickButton("저장");
  await screen.findByRole("alertdialog");
  clickButton("빼고 저장");
  await waitFor(() => expect(onSaved).toHaveBeenCalled());
  expect(put).toHaveBeenCalledWith("/api/book-note/custom-templates/12", {
    name: "소설 노트",
    description: "설명",
    sections: [{ key: "c_a", label: "인물", prompt: "" }],
  });
});

it("쓰던 글이 없는 칸은 묻지 않고 뺀다", async () => {
  const put = vi.spyOn(apiClient, "put").mockResolvedValue(TEMPLATE);
  renderForm({ template: TEMPLATE, unsavedKeys: ["c_a"] });

  await removeSection(2);
  await waitFor(() => expect(labels()).toEqual(["인물"]));
  clickButton("저장");

  await waitFor(() => expect(put).toHaveBeenCalled());
  expect(screen.queryByRole("alertdialog")).toBeNull();
});

it.each([
  [400, "다른 곳에서 먼저 고쳤을 수 있어요. 새로고침한 뒤 다시 고쳐주세요."],
  [404, "이미 지운 기록법이에요."],
])("수정이 %i로 실패하면 이유를 알린다", async (statusCode, message) => {
  vi.spyOn(apiClient, "put").mockRejectedValue(
    new APIError("서버 원문", "server", statusCode),
  );
  renderForm({ template: TEMPLATE });

  write("이름", "새 이름");
  clickButton("저장");

  expect(await screen.findByText(message)).toBeTruthy();
});

// 창은 저장 중에 닫히지 않았지만 페이지는 언제든 떠날 수 있다.
it("저장이 끝나기 전에 화면을 떠나면 결과를 알리지 않는다", async () => {
  let finish: (value: unknown) => void = () => {};
  vi.spyOn(apiClient, "post").mockReturnValue(
    new Promise((resolve) => {
      finish = resolve;
    }) as never,
  );
  const { onSaved, unmount } = renderForm();
  write("이름", "소설 노트");
  write("1번째 칸 이름", "인물");
  clickButton("만들기");
  await screen.findByRole("button", { name: "만드는 중…" });

  unmount();
  await act(async () => finish(CREATED));

  expect(onSaved).not.toHaveBeenCalled();
});
