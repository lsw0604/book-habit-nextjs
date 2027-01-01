import {
  act,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { APIError, apiClient } from "@/shared/api";
import { Dialog, DialogContent, DialogTitle } from "@/shared/ui";
import { renderWithClient } from "@test/render-hook-with-client";

import { SaveBookNoteTemplateForm } from "./save-book-note-template-form";

const CREATED = { id: 12, name: "소설 노트", description: "", sections: [] };

const renderForm = () => {
  const onSaved = vi.fn();
  const onOpenChange = vi.fn();
  renderWithClient(
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>내 기록법 만들기</DialogTitle>
        <SaveBookNoteTemplateForm onSaved={onSaved} onCancel={vi.fn()} />
      </DialogContent>
    </Dialog>,
  );
  return { onSaved, onOpenChange };
};

const input = (name: string) =>
  screen.getByRole<HTMLInputElement>("textbox", { name });

const write = (name: string, value: string) =>
  fireEvent.change(input(name), { target: { value } });

const clickButton = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }));

const labels = () =>
  screen
    .getAllByRole<HTMLInputElement>("textbox", { name: /번째 칸 이름$/ })
    .map(({ value }) => value);

/** 이름이 `names`인 칸을 차례로 채운다. */
const fillSections = async (...names: string[]) => {
  for (const [index, name] of names.entries()) {
    if (index > 0) clickButton("칸 추가");
    await screen.findByRole("textbox", { name: `${index + 1}번째 칸 이름` });
    write(`${index + 1}번째 칸 이름`, name);
  }
};

const openMenu = async (position: number) => {
  clickButton(`${position}번째 칸 메뉴`);
  return within(
    await screen.findByRole("dialog", { name: `${position}번째 칸 메뉴` }),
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

it("가운데 칸을 빼도 나머지 칸의 글은 그대로다", async () => {
  renderForm();
  await fillSections("인물", "장면", "문체");

  (await openMenu(2)).getByRole("button", { name: "빼기" }).click();

  await waitFor(() => expect(labels()).toEqual(["인물", "문체"]));
});

it("칸이 하나뿐이면 칸의 메뉴가 없고, 열 개면 더 추가할 수 없다", async () => {
  renderForm();
  expect(screen.queryByRole("button", { name: /칸 메뉴$/ })).toBeNull();

  for (let count = 2; count <= 10; count += 1) {
    clickButton("칸 추가");
    await screen.findByRole("textbox", { name: `${count}번째 칸 이름` });
  }

  expect(screen.queryByRole("button", { name: "칸 추가" })).toBeNull();
  expect(screen.getByText("칸은 10개까지 만들 수 있어요.")).toBeTruthy();
  expect(screen.getByText("10 / 10")).toBeTruthy();
});

it("칸의 메뉴에서 ESC를 누르면 메뉴만 닫힌다", async () => {
  const { onOpenChange } = renderForm();
  await fillSections("인물", "장면");

  await openMenu(2);
  fireEvent.keyDown(screen.getByRole("button", { name: "위로" }), {
    key: "Escape",
  });

  await waitFor(() =>
    expect(screen.queryByRole("button", { name: "위로" })).toBeNull(),
  );
  expect(onOpenChange).not.toHaveBeenCalled();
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
  expect(input("1번째 칸 이름").getAttribute("aria-invalid")).toBe("false");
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
