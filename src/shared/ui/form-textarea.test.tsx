import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { expect, it } from "vitest";

import { FormTextarea } from "./form-textarea";

function Field({ error, hint }: { error?: string; hint?: string }) {
  const [value, setValue] = useState("");

  return (
    <FormTextarea
      id="memo"
      label="메모"
      limit={10}
      hint={hint}
      error={error}
      value={value}
      onChange={(event) => setValue(event.target.value)}
    />
  );
}

const memo = () =>
  screen.getByRole<HTMLTextAreaElement>("textbox", { name: "메모" });
const type = (value: string) => fireEvent.change(memo(), { target: { value } });
/** 스크린 리더가 칸과 함께 읽는 글. */
const description = () =>
  (memo().getAttribute("aria-describedby") ?? "")
    .split(" ")
    .filter(Boolean)
    .map((id) => document.getElementById(id)?.textContent)
    .join(" ");

it("넘치게 붙여넣어도 자르지 않고, 얼마나 줄일지 바로 알린다", () => {
  render(<Field />);

  type("열두 글자를 붙여넣음!");

  expect(memo().value).toBe("열두 글자를 붙여넣음!");
  expect(memo().getAttribute("aria-invalid")).toBe("true");
  expect(description()).toContain("2자를 줄여주세요");
});

it("줄이면 오류 표시가 바로 사라진다", () => {
  render(<Field />);
  type("열두 글자를 붙여넣음!");

  type("짧은 글");

  expect(memo().getAttribute("aria-invalid")).toBe("false");
  expect(screen.queryByText(/줄여주세요/)).toBeNull();
  expect(screen.getByText("4 / 10")).toBeTruthy();
});

it("넘쳤을 때 폼의 글자 수 오류를 겹쳐 보이지 않는다", () => {
  render(<Field error="메모는 10자까지 쓸 수 있어요." />);

  type("열두 글자를 붙여넣음!");

  expect(screen.queryByText("메모는 10자까지 쓸 수 있어요.")).toBeNull();
  expect(screen.getAllByText(/줄여주세요/)).toHaveLength(1);
});

it("그 밖의 폼 오류는 그대로 보이고 칸과 연결한다", () => {
  render(<Field error="메모를 입력해주세요." hint="무엇이 남았나요?" />);

  expect(screen.getByRole("alert").textContent).toBe("메모를 입력해주세요.");
  expect(memo().getAttribute("aria-invalid")).toBe("true");
  expect(description()).toContain("무엇이 남았나요?");
  expect(description()).toContain("메모를 입력해주세요.");
});

it("선택 항목이면 라벨 옆에 선택이라고 붙인다", () => {
  render(<FormTextarea id="memo" label="메모" optional />);

  expect(screen.getByRole("textbox", { name: "메모 선택" })).toBeTruthy();
});
